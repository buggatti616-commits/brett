"""Pydantic models for the AI Automation Assistant."""
import uuid
from datetime import datetime, timezone
from typing import List, Optional, Any
from pydantic import BaseModel, Field, ConfigDict, EmailStr


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def gen_id():
    return str(uuid.uuid4())


# ---------- Auth ----------
class SignupInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(default="")


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class UserPublic(BaseModel):
    id: str
    email: str
    name: str
    automation_mode: bool = False
    created_at: str


# ---------- Profile ----------
class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    dob: Optional[str] = None
    occupation: Optional[str] = None
    company: Optional[str] = None
    website: Optional[str] = None
    extra_notes: Optional[str] = None


# ---------- Events ----------
class EventInput(BaseModel):
    title: str
    start: str
    end: Optional[str] = None
    location: Optional[str] = None
    attendees: List[str] = []
    note: Optional[str] = None


class EventParseInput(BaseModel):
    text: str
    tz: str = "UTC"


# ---------- Bills ----------
class BillInput(BaseModel):
    name: str
    amount: float
    due_date: str  # ISO date
    category: Optional[str] = "General"
    recurring: bool = False
    frequency: Optional[str] = "monthly"  # monthly/weekly/yearly
    paid: bool = False
    note: Optional[str] = None


class BillUpdate(BaseModel):
    name: Optional[str] = None
    amount: Optional[float] = None
    due_date: Optional[str] = None
    category: Optional[str] = None
    recurring: Optional[bool] = None
    frequency: Optional[str] = None
    paid: Optional[bool] = None
    note: Optional[str] = None


# ---------- Reminders ----------
class ReminderInput(BaseModel):
    title: str
    due_at: Optional[str] = None
    priority: str = "medium"
    source: Optional[str] = "manual"
    done: bool = False


class ReminderUpdate(BaseModel):
    title: Optional[str] = None
    due_at: Optional[str] = None
    priority: Optional[str] = None
    done: Optional[bool] = None


# ---------- Email drafts ----------
class EmailDraftInput(BaseModel):
    prompt: str
    tone: str = "professional"
    length: str = "medium"
    content: str
    subject: Optional[str] = ""


class EmailGenInput(BaseModel):
    prompt: str
    tone: str = "professional"
    length: str = "medium"


# ---------- Budget ----------
class BudgetItem(BaseModel):
    name: str
    amount: float


class BudgetGenInput(BaseModel):
    income: float
    currency: str = "USD"
    fixed_bills: List[BudgetItem] = []
    variable_expenses: List[BudgetItem] = []
    goal: str = ""


class BudgetSaveInput(BaseModel):
    inputs: dict
    result: dict


# ---------- Form autofill ----------
class AutofillInput(BaseModel):
    questions: List[str]


# ---------- Agent chat ----------
class AgentChatInput(BaseModel):
    message: str


# ---------- Reminder suggest ----------
class ReminderSuggestInput(BaseModel):
    context: str
