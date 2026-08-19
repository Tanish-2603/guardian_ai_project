import pytest
from app.services.ai_service import FallbackRiskEngine, AIService
from app.schemas.risk import RiskLevel, RiskAssessmentResult

def test_low_risk_scenario():
    situation = "I am walking home from college during the evening."
    result = FallbackRiskEngine.analyze(situation)
    
    assert isinstance(result, RiskAssessmentResult)
    assert 0 <= result.risk_score <= 100
    assert result.risk_level == RiskLevel.LOW
    assert result.risk_score < 30
    assert len(result.risk_factors) >= 1
    assert len(result.recommended_actions) >= 1
    assert result.notify_trusted_contact is False

def test_medium_risk_scenario():
    situation = "I am alone in an unfamiliar area and it is getting late."
    result = FallbackRiskEngine.analyze(situation)
    
    assert isinstance(result, RiskAssessmentResult)
    assert 0 <= result.risk_score <= 100
    assert result.risk_level == RiskLevel.MEDIUM
    assert 30 <= result.risk_score < 60
    assert any("isolation" in f.lower() or "alone" in f.lower() or "unfamiliar" in f.lower() for f in result.risk_factors)

def test_high_risk_scenario():
    situation = "I think someone has been following me for several minutes."
    result = FallbackRiskEngine.analyze(situation)
    
    assert isinstance(result, RiskAssessmentResult)
    assert 0 <= result.risk_score <= 100
    assert result.risk_level == RiskLevel.HIGH
    assert 60 <= result.risk_score < 80
    assert any("following" in f.lower() or "stalking" in f.lower() for f in result.risk_factors)
    assert result.notify_trusted_contact is True

def test_critical_risk_scenario():
    situation = "I am being threatened and I feel that I may be in immediate danger."
    result = FallbackRiskEngine.analyze(situation)
    
    assert isinstance(result, RiskAssessmentResult)
    assert 0 <= result.risk_score <= 100
    assert result.risk_level == RiskLevel.CRITICAL
    assert result.risk_score >= 80
    assert result.notify_trusted_contact is True
    assert any("threat" in f.lower() or "violence" in f.lower() for f in result.risk_factors)

def test_empty_situation_handling():
    result = FallbackRiskEngine.analyze("")
    assert isinstance(result, RiskAssessmentResult)
    assert 0 <= result.risk_score <= 100
