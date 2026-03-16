from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.data_service import data_service
from services.ai_service import generate_chart_config, generate_insights, generate_recommended_questions
import pydantic

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(pydantic.BaseModel):
    query: str
    context: dict = None

@app.post("/api/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        schema = data_service.load_data(contents, file.filename)
        questions = await generate_recommended_questions(schema)
        return {"schema": schema, "recommended_questions": questions}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/analyze-schema")
async def analyze_schema():
    schema = data_service.get_schema_info()
    if not schema:
        raise HTTPException(status_code=404, detail="No dataset uploaded")
    return schema

@app.post("/api/generate-charts")
async def generate_charts(request: QueryRequest):
    schema = data_service.get_schema_info()
    if not schema:
        raise HTTPException(status_code=404, detail="No dataset uploaded")
    
    chart_config = await generate_chart_config(request.query, schema, request.context)
    if "error" in chart_config:
        return {"error": chart_config["error"]}
        
    chart_data = data_service.query_data(chart_config)
    if not chart_data:
        return {"error": "Could not generate chart data for this query."}
        
    return {
        "config": chart_config,
        "data": chart_data
    }

@app.post("/api/generate-insights")
async def generate_insights_route(request: dict):
    chart_data = request.get("data")
    query = request.get("query")
    schema = data_service.get_schema_info()
    insights = await generate_insights(chart_data, query, schema)
    return insights

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
