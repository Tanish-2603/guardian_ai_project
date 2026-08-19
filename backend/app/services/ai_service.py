import json
import logging
import re
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from app.config import settings
from app.schemas.risk import RiskAssessmentResult, RiskLevel

logger = logging.getLogger("guardian_ai.ai")

SYSTEM_SAFETY_PROMPT = """You are GuardianAI, an expert emergency risk assessment engine designed for personal safety assistance.
Your job is to analyze user-described situations, estimate risk levels calmly and objectively, identify key contributing risk indicators, and provide practical, de-escalating, safety-first immediate guidance.

CRITICAL RULES:
1. NEVER encourage confrontation, investigation, fighting, pursuing, or aggression against any person.
2. Prioritize: de-escalation, moving toward populated/well-lit areas, alerting trusted contacts, and contacting local emergency services if in danger.
3. Risk Score ranges (0 to 100):
   - LOW (0-29): General minor uncertainty or normal travel without active threat indicators.
   - MEDIUM (30-59): Sub-optimal environments (dark, isolated, unfamiliar, minor suspicious presence without direct pursuit/threat).
   - HIGH (60-79): Active stalking/following, persistent unknown individual closing distance, unsafe transit, minor medical or property danger.
   - CRITICAL (80-100): Immediate physical danger, violent threats, weapon presence, being cornered/trapped, active break-in, severe medical/fire emergency.
4. Output MUST be ONLY valid JSON adhering exactly to this schema:
{
  "risk_score": <int 0-100>,
  "risk_level": "<LOW|MEDIUM|HIGH|CRITICAL>",
  "summary": "<Calm, clear 1-2 sentence assessment>",
  "risk_factors": ["<indicator 1>", "<indicator 2>", "..."],
  "recommended_actions": ["<safety action 1>", "<safety action 2>", "..."],
  "notify_trusted_contact": <true|false>,
  "confidence": <float 0.50-0.99>
}
Do not include markdown backticks or commentary outside the JSON."""


class FallbackRiskEngine:
    """
    Intelligent rule-weighted emergency reasoning engine.
    Calibrates risk score (0-100) and risk level (LOW/MEDIUM/HIGH/CRITICAL) accurately.
    """
    @staticmethod
    def analyze(situation: str) -> RiskAssessmentResult:
        text = situation.lower().strip()
        if not text:
            text = "walking home calmly"

        factors = []
        
        # 1. Critical Risk Checks (Imminent Physical Threat / Trapped / Violence / Medical / Fire)
        critical_patterns = [
            (r"\b(threat|threatened|threatening|kill|attack|stab|gun|weapon|knife|strangle|hurt me|assault|immediate danger|in immediate danger)\b", "Explicit threat or imminent physical danger"),
            (r"\b(trapped|cornered|cannot escape|can't get out|locked in|blocking my way|blocked the exit)\b", "Restricted mobility or blocked escape route"),
            (r"\b(break(ing)? in|broke in|intruder|forced entry|trying my door)\b", "Active intrusion or home perimeter breach"),
            (r"\b(bleeding heavily|unconscious|chest pain|overdose|choking|can't breathe|severe injury)\b", "Immediate medical emergency"),
            (r"\b(fire|explosion|smoke filling|gas leak)\b", "Immediate environmental hazard")
        ]

        # 2. High Risk Checks (Following / Stalking / Pursuit / Unsafe Transit)
        high_patterns = [
            (r"\b(following me|tailing me|chasing me|stalking|followed for|walking behind me for|someone has been following)\b", "Active following or stalking behavior"),
            (r"\b(grabbing|touched|pulled|running after|closing distance|approaching me aggressively)\b", "Physical approach or pursuit"),
            (r"\b(won't let me leave|insisting on giving me a ride|driver won't stop|wrong route|car doors locked)\b", "Transit confinement or ride safety concern"),
            (r"\b(circling the block|waiting outside my|loitering outside my car)\b", "Targeted suspicious proximity")
        ]

        # 3. Medium Risk Checks (Environmental Vulnerability / Isolation / Low Light / Unfamiliarity)
        medium_patterns = [
            (r"\b(alone|by myself|isolated|deserted|empty street|no one around)\b", "Isolation / traveling alone without immediate bystanders"),
            (r"\b(unfamiliar|lost|don't know where i am|wrong neighborhood)\b", "Unfamiliar geographic area"),
            (r"\b(pitch black|no streetlights|dimly lit)\b", "Poorly lit environment with low visibility"),
            (r"\b(suspicious|creepy|staring at me|acting strange|watching me)\b", "Unsettling behavior observed in immediate vicinity"),
            (r"\b(drunk|intoxicated|yelling|aggressive yelling)\b", "Volatile or unpredictable individual nearby"),
            (r"\b(phone (dying|at \d+%|low battery)|battery dying)\b", "Communication vulnerability (low battery)")
        ]

        has_critical = False
        has_high = False
        has_medium = False

        for pattern, label in critical_patterns:
            if re.search(pattern, text):
                has_critical = True
                if label not in factors:
                    factors.append(label)

        for pattern, label in high_patterns:
            if re.search(pattern, text):
                has_high = True
                if label not in factors:
                    factors.append(label)

        for pattern, label in medium_patterns:
            if re.search(pattern, text):
                has_medium = True
                if label not in factors:
                    factors.append(label)

        # Baseline check if evening/night alone
        if "dark" in text or "night" in text or "late" in text:
            if not any("lit" in f.lower() or "isolation" in f.lower() for f in factors):
                factors.append("Evening / nighttime travel conditions")

        # Compute calibrated score based on highest tier matched
        if has_critical:
            score = 88 + min(len(factors) * 2, 9)
            score = min(score, 98)
            level = RiskLevel.CRITICAL
            notify_contact = True
            actions = [
                "Seek immediate refuge in an open, occupied business or public facility",
                "Dial local emergency dispatch (e.g. 911 / 112) immediately if in imminent danger",
                "Alert a trusted contact with your exact live coordinates",
                "Do NOT attempt to confront, challenge, or engage the threatening party",
                "Keep moving toward well-populated zones and make your presence known to security/staff"
            ]
            summary = "The situation presents urgent indicators of personal safety risk requiring immediate de-escalating safety measures."
            confidence = 0.95

        elif has_high:
            score = 68 + min(len(factors) * 3, 9)
            score = min(score, 78)
            level = RiskLevel.HIGH
            notify_contact = True
            actions = [
                "Move promptly toward a brightly lit, populated commercial establishment or transit hub",
                "Call or notify a trusted contact and maintain an active phone line",
                "Change direction or cross the street to enter a public store or lobby",
                "Avoid secluded alleys, shortcuts, or unlit paths",
                "Keep emergency numbers pre-dialed and ready on your device"
            ]
            summary = "Elevated safety risk indicators detected (such as persistent following or targeted suspicious behavior). Heightened vigilance advised."
            confidence = 0.91

        elif has_medium or ("unfamiliar" in text and "late" in text) or ("alone" in text and ("dark" in text or "late" in text)):
            score = 42 + min(len(factors) * 3, 12)
            score = min(score, 56)
            level = RiskLevel.MEDIUM
            notify_contact = False
            actions = [
                "Stay attentive to your surroundings and put away distractions (e.g., earphones)",
                "Stick to well-lit main thoroughfares with active foot or vehicle traffic",
                "Share your estimated time of arrival or trip status with a friend",
                "Locate the nearest open convenience store, station, or 24/7 establishment as a precaution"
            ]
            summary = "Moderate risk factors detected primarily related to environmental conditions (isolation or low lighting) without confirmed immediate threats."
            confidence = 0.86

        else:
            if not factors:
                factors.append("Standard ambient environmental observation")
            score = 16 + min(len(factors) * 2, 8)
            score = min(score, 26)
            level = RiskLevel.LOW
            notify_contact = False
            actions = [
                "Maintain standard everyday situational awareness",
                "Keep your phone adequately charged while traveling",
                "Proceed calmly along your planned route"
            ]
            summary = "Routine travel conditions detected with minimal direct safety concerns."
            confidence = 0.89

        return RiskAssessmentResult(
            risk_score=score,
            risk_level=level,
            summary=summary,
            risk_factors=factors[:5],
            recommended_actions=actions[:5],
            notify_trusted_contact=notify_contact,
            confidence=confidence,
            engine_used="guardian_fallback_engine"
        )


class AIService:
    @classmethod
    async def analyze_situation(cls, situation: str) -> RiskAssessmentResult:
        situation_clean = situation.strip()
        if not situation_clean:
            return FallbackRiskEngine.analyze("Walking home calmly")

        api_key = settings.GEMINI_API_KEY.strip() if settings.GEMINI_API_KEY else ""

        if not api_key:
            logger.info("No GEMINI_API_KEY configured. Running built-in safety reasoning engine.")
            return FallbackRiskEngine.analyze(situation_clean)

        # Attempt Gemini API invocation
        try:
            prompt = f"{SYSTEM_SAFETY_PROMPT}\n\nUser Situation:\n\"{situation_clean}\"\n\nJSON Response:"
            
            try:
                import google.generativeai as genai
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel(settings.GEMINI_MODEL or "gemini-1.5-flash")
                response = model.generate_content(
                    prompt,
                    generation_config={"response_mime_type": "application/json"}
                )
                raw_text = response.text.strip()
            except Exception as direct_genai_err:
                logger.warning(f"GenerativeAI SDK call failed ({direct_genai_err}), trying REST fallback...")
                import httpx
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={api_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json"}
                }
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.post(url, json=payload)
                    resp_json = resp.json()
                    raw_text = resp_json["candidates"][0]["content"]["parts"][0]["text"].strip()

            raw_text = re.sub(r"^```json\s*", "", raw_text)
            raw_text = re.sub(r"\s*```$", "", raw_text)
            parsed = json.loads(raw_text)

            score = int(parsed.get("risk_score", 50))
            score = min(max(score, 0), 100)

            if score >= 80:
                calc_level = RiskLevel.CRITICAL
            elif score >= 60:
                calc_level = RiskLevel.HIGH
            elif score >= 30:
                calc_level = RiskLevel.MEDIUM
            else:
                calc_level = RiskLevel.LOW

            return RiskAssessmentResult(
                risk_score=score,
                risk_level=calc_level,
                summary=parsed.get("summary", "Safety assessment complete."),
                risk_factors=parsed.get("risk_factors", ["Contextual observation"]),
                recommended_actions=parsed.get("recommended_actions", ["Move to a safe public space"]),
                notify_trusted_contact=bool(parsed.get("notify_trusted_contact", score >= 60)),
                confidence=float(parsed.get("confidence", 0.90)),
                engine_used="gemini"
            )

        except Exception as e:
            logger.error(f"Gemini API analysis failed: {e}. Falling back safely to built-in reasoning engine.")
            return FallbackRiskEngine.analyze(situation_clean)
