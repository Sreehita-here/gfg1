import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

model = genai.GenerativeModel('gemini-2.5-flash')

async def generate_chart_config(query, schema_info, context=None):
    prompt = f"""
    You are an expert Data Analyst and SQL Engineer. Your task is to translate a user query into a precise chart configuration and a DuckDB-compatible SQL query.
    
    ## Dataset Schema (table name is 'df'):
    {json.dumps(schema_info, indent=2)}
    
    ## User Query:
    "{query}"
    
    ## Current Context:
    {json.dumps(context) if context else "No previous context."}
    
    ## SQL Rules (MANDATORY):
    - Table name is always 'df'.
    - ALWAYS wrap column names and the table name in double quotes (e.g., SELECT "Column Name" FROM "df").
    - If a column contains numbers but is of type 'object', use `CAST("col" AS BIGINT)` or `CAST("col" AS DOUBLE)` for aggregations.
    - NEVER use `OFFSET` in the middle of a query. If you need to skip rows, filter them using `WHERE` or `LIMIT ... OFFSET ...` at the very end.
    - DuckDB is case-sensitive for quoted identifiers. Use the exact case from the schema.
    
    ## Instructions:
    1. Analyze the schema to find the most relevant columns for the query.
    2. BE FLEXIBLE WITH SYNONYMS: Map user terms to schema columns.
    3. Generate a SQL query that transforms the data for the chart.
    4. SQL MUST BE COMPATIBLE WITH DUCKDB.
    5. If the query ABSOLUTELY cannot be answered, return an "error" key.
    
    ## Response Format:
    {{
        "chart_type": "bar" | "line" | "pie" | "scatter" | "area" | "stacked_bar" | "histogram",
        "x_axis": "exact_column_name_from_sql_result",
        "y_axis": "exact_column_name" | ["col1", "col2"],
        "sql_query": "SELECT \"col1\", SUM(\"col2\") FROM \"df\" GROUP BY \"col1\"",
        "title": "Clear descriptive title",
        "reasoning": "Brief explanation of why this chart and SQL were chosen."
    }}
    
    ## SQL Instructions:
    - For Histograms: Use `WIDTH_BUCKET` or custom `CASE` statements to create bins.
    - For synonyms: If a user asks for "revenue", map to "price" or "sales" if appropriate.
    - ALWAYS ensure the SQL returns actual data. Avoid queries that might return 0 rows.
    - If the query ABSOLUTELY cannot be answered, return an "error" key with a clear reason.
    
    Example for "Top 5 products by sales":
    {{
        "chart_type": "bar",
        "x_axis": "product_name",
        "y_axis": "total_sales",
        "sql_query": "SELECT \"product_name\", SUM(\"sales\") as \"total_sales\" FROM \"df\" GROUP BY \"product_name\" ORDER BY \"total_sales\" DESC LIMIT 5",
        "title": "Top 5 Products by Total Sales",
        "reasoning": "A bar chart is best for comparing discrete product sales."
    }}
    """
    
    try:
        response = model.generate_content(prompt)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return {
            "chart_type": "bar",
            "x_axis": "",
            "y_axis": "",
            "aggregation": "sum",
            "title": "AI Service Unavailable",
            "reasoning": "Fallback due to API error",
            "error": str(e)
        }
    try:
        # Extract JSON if there's markdown wrapping
        text = response.text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(text)
        # Ensure critical keys exist
        required_keys = ["chart_type", "x_axis", "y_axis", "title", "reasoning"]
        for key in required_keys:
            if key not in result:
                result[key] = "" if key != "chart_type" else "bar"
        return result
    except Exception as e:
        print(f"Error parsing Gemini response: {e}")
        return {
            "chart_type": "bar",
            "x_axis": "",
            "y_axis": "",
            "aggregation": "sum",
            "title": "Failed to generate chart",
            "reasoning": "Response parsing failed",
            "error": "Failed to generate chart config"
        }

async def generate_insights(chart_data, query, schema_info=None):
    chart_snippet = json.dumps(chart_data[:10], indent=2) if chart_data else "No data available"
    schema_snippet = json.dumps(schema_info, indent=2) if schema_info else "No schema available"
    
    prompt = f"""
    You are a Senior Data Analyst providing a summary report to an executive.
    
    ## Context:
    - User Question: "{query}"
    - Chart Data (Top 10 rows): {chart_snippet}
    - Full Dataset Schema: {schema_snippet}
    
    ## Goal:
    Provide a comprehensive, accurate, and professional answer to the user's question, followed by deeper analysis.
    
    ## Instructions:
    1. **direct_answer**: This is the most important part. Answer the user's question directly and thoroughly. If they ask for a specific number, calculate it or find it in the data. Be conversational but professional. (e.g., "Total revenue for 2023 was $1.2M, which represents a 15% increase over last year.")
    2. **explain_chart**: Briefly explain how the visual representation supports the data.
    3. **key_insights**: Highlight 3 non-obvious patterns or interesting facts.
    4. **opportunities & risks**: Provide actionable business strategic advice.
    
    Respond ONLY with a valid JSON object using this structure:
    {{
        "direct_answer": "Natural language answer here",
        "explain_chart": "Explanation here",
        "key_insights": ["Insight 1", "Insight 2", "Insight 3"],
        "opportunities": ["Opportunity 1", "Opportunity 2"],
        "risks": ["Risk 1", "Risk 2"]
    }}
    """
    
    try:
        response = model.generate_content(prompt)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return {
            "direct_answer": "I'm sorry, I couldn't generate an answer at this time.",
            "explain_chart": "No explanation available.",
            "key_insights": [],
            "opportunities": [],
            "risks": []
        }
    
    try:
        text = response.text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        result = json.loads(text)
        # Ensure all keys exist
        for key in ["direct_answer", "explain_chart", "key_insights", "opportunities", "risks"]:
            if key not in result:
                result[key] = [] if "insights" in key or "opportunities" in key or "risks" in key else ""
        return result
    except Exception as e:
        print(f"Error parsing Gemini response: {e}")
        return {
            "direct_answer": "The AI provided a response, but it couldn't be parsed correctly.",
            "explain_chart": "No explanation available.",
            "key_insights": [],
            "opportunities": [],
            "risks": []
        }

async def generate_recommended_questions(schema_info):
    prompt = f"""
    Based on this dataset schema, suggest 4-6 business questions that a user might want to ask.
    
    Schema: {json.dumps(schema_info, indent=2)}
    
    Respond ONLY with a JSON array of strings.
    """
    
    try:
        response = model.generate_content(prompt)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return ["What is the total revenue?", "Show me trends over time."]
    
    try:
        text = response.text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        return json.loads(text)
    except:
        return ["What is the total revenue?", "Show me trends over time."]
