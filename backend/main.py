from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import random
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="Learning Path Generator API")

class UserLogin(BaseModel):
    email: str
    password: str

@app.post("/login")
async def login(user: UserLogin):
    # Permissive login: Allow any gmail to log in
    if not user.email.endswith("@gmail.com"):
        # We'll allow it anyway but maybe suggest gmail? 
        # Actually, let's just allow ANY email as requested.
        pass
    
    return {
        "status": "success",
        "message": f"Welcome, {user.email}!",
        "token": "fake-jwt-token-for-demo"
    }


# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Step(BaseModel):
    title: str
    description: str
    resources: List[str]
    duration: str

class Phase(BaseModel):
    name: str
    steps: List[Step]

class LearningPath(BaseModel):
    topic: str
    difficulty: str
    estimated_time: str
    phases: List[Phase]

# Mock data for demonstration
TOPICS_DATA = {
    "react": {
        "phases": [
            {
                "name": "Phase 1: Foundations",
                "steps": [
                    {"title": "JavaScript ES6+", "description": "Master arrow functions, destructuring, and modules.", "resources": ["MDN Web Docs", "JavaScript.info"], "duration": "1 week"},
                    {"title": "React Basics", "description": "Understand JSX, Components, and Props.", "resources": ["Official React Docs", "Beta React Docs"], "duration": "1 week"}
                ]
            },
            {
                "name": "Phase 2: State & Effects",
                "steps": [
                    {"title": "Hooks Deep Dive", "description": "Learn useState, useEffect, and useContext.", "resources": ["React Hooks Guide", "Kent C. Dodds Blog"], "duration": "2 weeks"},
                    {"title": "State Management", "description": "Zustand, Redux Toolkit or Context API.", "resources": ["Zustand Docs", "Redux Toolkit Tutorial"], "duration": "1 week"}
                ]
            }
        ]
    },
    "python": {
        "phases": [
            {
                "name": "Phase 1: Basic Syntax",
                "steps": [
                    {"title": "Variables & Types", "description": "Learn basic data types and variable assignment.", "resources": ["Python.org", "W3Schools"], "duration": "3 days"},
                    {"title": "Control Flow", "description": "Loops, if-else, and exception handling.", "resources": ["Real Python"], "duration": "4 days"}
                ]
            },
            {
                "name": "Phase 2: Data Structures",
                "steps": [
                    {"title": "Lists, Dicts, Sets", "description": "Efficient data manipulation.", "resources": ["Python Docs"], "duration": "1 week"},
                    {"title": "Functional Programming", "description": "Map, filter, and lambdas.", "resources": ["Programiz"], "duration": "3 days"}
                ]
            }
        ]
    }
}

@app.get("/")
async def root():
    return {"message": "Welcome to Learning Path Generator API"}

@app.post("/generate", response_model=LearningPath)
async def generate_path(topic: str, difficulty: str = "Beginner"):
    topic_lower = topic.lower().strip()
    
    if topic_lower in TOPICS_DATA:
        data = TOPICS_DATA[topic_lower]
        return LearningPath(
            topic=topic,
            difficulty=difficulty,
            estimated_time="4-8 weeks",
            phases=[Phase(**p) for p in data["phases"]]
        )
    
    # Generic generator for unknown topics
    return LearningPath(
        topic=topic,
        difficulty=difficulty,
        estimated_time="6 weeks",
        phases=[
            Phase(name="Introduction", steps=[
                Step(title=f"Fundamentals of {topic}", description=f"Learn the core concepts and history of {topic}.", resources=["Google Search", "YouTube Tutorials"], duration="1 week"),
                Step(title="Environment Setup", description="Install necessary tools and libraries.", resources=["Official Documentation"], duration="3 days")
            ]),
            Phase(name="Core Concepts", steps=[
                Step(title="Standard Syntax", description=f"Master the syntax and basic operations of {topic}.", resources=["Documentation", "Interactive Courses"], duration="2 weeks"),
                Step(title="Building Small Projects", description="Apply your knowledge by building 3 small tools.", resources=["GitHub", "Project Ideas"], duration="2 weeks")
            ]),
            Phase(name="Advanced Topics", steps=[
                Step(title="Optimization", description="Learn how to make your code faster and more efficient.", resources=["Advanced Guides"], duration="1 week")
            ])
        ]
    )

if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host=host, port=port)
