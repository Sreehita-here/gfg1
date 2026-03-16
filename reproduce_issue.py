import pandas as pd
import duckdb
import json

class MockDataService:
    def __init__(self):
        self.df = pd.DataFrame({
            'Category': ['A', 'B', 'A', 'B'],
            'Value': [10, 20, 30, 40]
        })

    def execute_sql(self, sql_query):
        if self.df is None:
            print("DF is None")
            return None
        
        try:
            # Current implementation
            df = self.df 
            print(f"Executing: {sql_query}")
            result_df = duckdb.query(sql_query).to_df()
            return result_df.to_dict(orient='records')
        except Exception as e:
            print(f"SQL Execution Error: {e}")
            return None

    def execute_sql_fixed(self, sql_query):
        if self.df is None:
            return None
        
        try:
            # Fixed implementation
            duckdb.register('df', self.df)
            result_df = duckdb.query(sql_query).to_df()
            return result_df.to_dict(orient='records')
        except Exception as e:
            print(f"SQL Execution Error (Fixed): {e}")
            return None

service = MockDataService()
sql = "SELECT Category, SUM(Value) as Total FROM df GROUP BY Category"

print("--- Testing current implementation ---")
result = service.execute_sql(sql)
print(f"Result: {result}")

print("\n--- Testing fixed implementation ---")
result_fixed = service.execute_sql_fixed(sql)
print(f"Result: {result_fixed}")
