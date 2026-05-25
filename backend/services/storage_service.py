"""
Simple in-memory + JSON file storage for history.
Swap out for MongoDB/Firebase in production.
"""
import json
import os
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional

STORAGE_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "history.json")


def _load() -> List[Dict[str, Any]]:
    os.makedirs(os.path.dirname(STORAGE_FILE), exist_ok=True)
    if not os.path.exists(STORAGE_FILE):
        return []
    try:
        with open(STORAGE_FILE, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []


def _save(records: List[Dict[str, Any]]) -> None:
    os.makedirs(os.path.dirname(STORAGE_FILE), exist_ok=True)
    with open(STORAGE_FILE, "w") as f:
        json.dump(records, f, indent=2, default=str)


def save_analysis(
    user_id: str,
    analysis_type: str,
    result: Dict[str, Any],
    inputs: Dict[str, Any],
) -> Dict[str, Any]:
    records = _load()
    entry = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "analysis_type": analysis_type,
        "timestamp": datetime.utcnow().isoformat(),
        "risk_level": result.get("risk_level", "Unknown"),
        "condition": result.get("condition", "Unknown"),
        "confidence": result.get("confidence", 0),
        "result": result,
        "inputs": inputs,
    }
    records.append(entry)
    _save(records)
    return entry


def get_history(user_id: str) -> List[Dict[str, Any]]:
    records = _load()
    user_records = [r for r in records if r.get("user_id") == user_id]
    # Sort newest first
    user_records.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    return user_records


def get_entry(entry_id: str) -> Optional[Dict[str, Any]]:
    records = _load()
    for r in records:
        if r.get("id") == entry_id:
            return r
    return None


def delete_entry(entry_id: str, user_id: str) -> bool:
    records = _load()
    new_records = [r for r in records if not (r.get("id") == entry_id and r.get("user_id") == user_id)]
    if len(new_records) == len(records):
        return False
    _save(new_records)
    return True
