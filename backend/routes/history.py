from fastapi import APIRouter, HTTPException
from services import storage_service

router = APIRouter()


@router.get("/{user_id}")
async def get_history(user_id: str):
    """Get all past analyses for a user."""
    records = storage_service.get_history(user_id)
    return {"user_id": user_id, "count": len(records), "records": records}


@router.get("/{user_id}/{entry_id}")
async def get_entry(user_id: str, entry_id: str):
    """Get a specific analysis entry."""
    entry = storage_service.get_entry(entry_id)
    if not entry or entry.get("user_id") != user_id:
        raise HTTPException(status_code=404, detail="Entry not found.")
    return entry


@router.delete("/{user_id}/{entry_id}")
async def delete_entry(user_id: str, entry_id: str):
    """Delete a specific analysis entry."""
    success = storage_service.delete_entry(entry_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Entry not found.")
    return {"message": "Entry deleted successfully."}
