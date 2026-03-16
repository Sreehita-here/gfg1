import sys
import os
import asyncio
import json

# Add current directory to path
sys.path.append(os.path.join(os.getcwd(), 'services'))

from data_service import DataService
from ai_service import generate_chart_config

async def verify_questions():
    ds = DataService()
    
    # Load dataset
    dataset_path = os.path.join(os.path.dirname(os.path.dirname(os.getcwd())), 'test_data.csv')
    if not os.path.exists(dataset_path):
        print(f"Dataset not found at {dataset_path}")
        return
        
    with open(dataset_path, 'rb') as f:
        content = f.read()
    
    print("Loading data...")
    schema = ds.load_data(content, 'test_data.csv')
    print(f"Schema Columns: {schema['columns']}")
    
    questions = [
        "Which campaign types deliver the highest Return on Investment (ROI) and total revenue, and how do their acquisition costs compare?",
        "What are the most effective channels for generating leads and conversions for different target audiences?",
        "How does the campaign duration influence engagement scores and conversion rates?",
        "Are there specific languages or customer segments that consistently show higher revenue or lower acquisition costs?",
        "What is the trend of overall campaign performance (revenue, ROI, conversions) over time, and are there any seasonal patterns or peak periods?"
    ]
    
    results = []
    
    for q in questions:
        print(f"\n--- Testing Question: {q} ---")
        config = await generate_chart_config(q, schema)
        
        if "error" in config:
            print(f"AI Error: {config['error']}")
            results.append({"question": q, "status": "AI_ERROR", "error": config['error']})
            continue
            
        print(f"Chart Type: {config.get('chart_type')}")
        print(f"SQL Generated: {config.get('sql_query')}")
        
        data = ds.query_data(config)
        
        if data is None:
            print("Data Error: query_data returned None")
            results.append({"question": q, "status": "DATA_ERROR", "sql": config.get('sql_query')})
        elif len(data) == 0:
            print("Data Warning: 0 rows returned")
            results.append({"question": q, "status": "ZERO_ROWS", "sql": config.get('sql_query')})
        else:
            print(f"Success: {len(data)} rows returned")
            results.append({"question": q, "status": "SUCCESS", "rows": len(data)})
            
    print("\n" + "="*50)
    print("FINAL RESULTS")
    print("="*50)
    for res in results:
        print(f"{res['question'][:50]}... : {res['status']}")
    print("="*50)

if __name__ == "__main__":
    asyncio.run(verify_questions())
