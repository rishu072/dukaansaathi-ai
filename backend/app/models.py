from typing import Literal, Optional
from pydantic import BaseModel, Field, model_validator


class ParseIn(BaseModel):
    text: str = Field(max_length=500)


class TransactionIn(BaseModel):
    type: Literal["sale", "credit"]
    customer_name: Optional[str] = Field(default=None, max_length=80)
    amount_paise: int = Field(gt=0, le=1_000_000_000)

    @model_validator(mode="after")
    def check(self):
        name = (self.customer_name or "").strip()
        if self.type == "credit" and not name:
            raise ValueError("customer_name is required for credit")
        self.customer_name = name or None
        return self
