import asyncio
import logging
import json
import os
import uuid
from datetime import datetime
from typing import Optional, Dict, Any, List
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings

logger = logging.getLogger("guardian_ai.db")

class LocalFallbackCollection:
    """A resilient, thread-safe asynchronous local store replicating MongoDB operations for zero-setup offline/demo mode."""
    def __init__(self, name: str, filepath: str):
        self.name = name
        self.filepath = filepath
        self._lock = asyncio.Lock()
        self._data: List[Dict[str, Any]] = []
        self._load()

    def _load(self):
        try:
            if os.path.exists(self.filepath):
                with open(self.filepath, "r", encoding="utf-8") as f:
                    self._data = json.load(f)
            else:
                self._data = []
        except Exception as e:
            logger.warning(f"Could not load local fallback storage for {self.name}: {e}")
            self._data = []

    def _save(self):
        try:
            os.makedirs(os.path.dirname(self.filepath), exist_ok=True)
            with open(self.filepath, "w", encoding="utf-8") as f:
                json.dump(self._data, f, default=str, indent=2)
        except Exception as e:
            logger.warning(f"Could not persist fallback storage for {self.name}: {e}")

    async def insert_one(self, doc: Dict[str, Any]):
        async with self._lock:
            doc_copy = dict(doc)
            if "_id" not in doc_copy:
                doc_copy["_id"] = str(uuid.uuid4())
            self._data.insert(0, doc_copy)
            self._save()
            class InsertResult:
                def __init__(self, inserted_id):
                    self.inserted_id = inserted_id
            return InsertResult(doc_copy["_id"])

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        async with self._lock:
            for item in self._data:
                match = True
                for k, v in query.items():
                    if k == "_id" and (str(item.get("_id")) == str(v) or str(item.get("id")) == str(v)):
                        continue
                    if item.get(k) != v:
                        match = False
                        break
                if match:
                    return dict(item)
            return None

    def find(self, query: Optional[Dict[str, Any]] = None):
        class Cursor:
            def __init__(self, data: List[Dict[str, Any]], query: Optional[Dict[str, Any]] = None):
                self._query = query or {}
                self._data = []
                for item in data:
                    match = True
                    for k, v in self._query.items():
                        if k == "_id" and (str(item.get("_id")) == str(v) or str(item.get("id")) == str(v)):
                            continue
                        if item.get(k) != v:
                            match = False
                            break
                    if match:
                        self._data.append(dict(item))
                self._sort_field = None
                self._sort_order = 1
                self._limit = 100

            def sort(self, field: str, order: int = 1):
                self._sort_field = field
                self._sort_order = order
                return self

            def limit(self, num: int):
                self._limit = num
                return self

            async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
                results = list(self._data)
                if self._sort_field:
                    reverse = (self._sort_order == -1)
                    results.sort(key=lambda x: str(x.get(self._sort_field, "")), reverse=reverse)
                limit = length if length is not None else self._limit
                return results[:limit]

        return Cursor(self._data, query)

    async def delete_one(self, query: Dict[str, Any]):
        async with self._lock:
            index_to_delete = None
            for idx, item in enumerate(self._data):
                match = True
                for k, v in query.items():
                    if k == "_id" and (str(item.get("_id")) == str(v) or str(item.get("id")) == str(v)):
                        continue
                    if item.get(k) != v:
                        match = False
                        break
                if match:
                    index_to_delete = idx
                    break
            
            deleted_count = 0
            if index_to_delete is not None:
                self._data.pop(index_to_delete)
                self._save()
                deleted_count = 1
            
            class DeleteResult:
                def __init__(self, count):
                    self.deleted_count = count
            return DeleteResult(deleted_count)

    async def count_documents(self, query: Dict[str, Any]) -> int:
        cursor = self.find(query)
        items = await cursor.to_list(1000)
        return len(items)


class LocalFallbackDB:
    def __init__(self, data_dir: str = ".data"):
        self.data_dir = data_dir
        self.collections: Dict[str, LocalFallbackCollection] = {}

    def get_collection(self, name: str) -> LocalFallbackCollection:
        if name not in self.collections:
            path = os.path.join(self.data_dir, f"{name}.json")
            self.collections[name] = LocalFallbackCollection(name, path)
        return self.collections[name]


class DatabaseManager:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[Any] = None
    is_live_mongo: bool = False
    fallback_db: Optional[LocalFallbackDB] = None

    @classmethod
    async def connect_db(cls):
        if settings.MONGODB_URI and settings.MONGODB_URI.strip():
            try:
                logger.info("Connecting to MongoDB Atlas...")
                cls.client = AsyncIOMotorClient(
                    settings.MONGODB_URI,
                    serverSelectionTimeoutMS=4000
                )
                # Verify connection
                await cls.client.admin.command('ping')
                cls.db = cls.client[settings.MONGODB_DB_NAME]
                cls.is_live_mongo = True
                logger.info("Successfully connected to MongoDB Atlas!")
                return
            except Exception as e:
                logger.warning(f"MongoDB connection failed ({e}). Initializing robust local fallback storage.")
        
        # Fallback local data directory
        data_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "storage")
        cls.fallback_db = LocalFallbackDB(data_dir=data_dir)
        cls.is_live_mongo = False
        logger.info("GuardianAI is running with persistent local fallback database.")

    @classmethod
    async def close_db(cls):
        if cls.client:
            cls.client.close()
            logger.info("Closed MongoDB connection.")

    @classmethod
    def get_collection(cls, name: str):
        if cls.is_live_mongo and cls.db is not None:
            return cls.db[name]
        if cls.fallback_db is None:
            data_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "storage")
            cls.fallback_db = LocalFallbackDB(data_dir=data_dir)
        return cls.fallback_db.get_collection(name)

db_manager = DatabaseManager()
