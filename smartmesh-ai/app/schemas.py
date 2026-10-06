from pydantic import BaseModel, Field


class CategoryItem(BaseModel):
    id: int
    name: str
    description: str | None = None


class AnalyzeIssueRequest(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    adressText: str = Field(min_length=1)
    categories: list[CategoryItem] = Field(min_length=1)
    imageBase64: str | None = None
    imageMimeType: str | None = "image/jpeg"


class AnalyzeIssueResponse(BaseModel):
    source: str
    engine: str
    category: str
    priority: str
    priorityLabel: str
    categoryId: int | None = None
    reason: str = ""
    aiCategory: str
    aiPriority: str
    confidence: float | None = None
