import pandas as pd
import io
import json
import duckdb
import os

class DataService:
    def __init__(self):
        self.df = None
        self.filename = None

    def load_data(self, content, filename):
        self.filename = filename
        try:
            if filename.endswith('.csv'):
                # Try UTF-8 first, fallback to latin-1
                try:
                    self.df = pd.read_csv(io.BytesIO(content), encoding='utf-8')
                except UnicodeDecodeError:
                    self.df = pd.read_csv(io.BytesIO(content), encoding='latin-1')
            elif filename.endswith(('.xlsx', '.xls')):
                self.df = pd.read_excel(io.BytesIO(content))
            else:
                raise ValueError(f"Unsupported file format: {filename}")
            
            # Basic cleanup: Drop completely empty rows and columns
            self.df.dropna(how='all', inplace=True)
            self.df.dropna(how='all', axis=1, inplace=True)
            
            # Header detection: If all columns are "Unnamed", look for the first row with data
            if any("Unnamed" in str(c) for c in self.df.columns):
                # Check if first few rows have better labels
                for i in range(min(5, len(self.df))):
                    row = self.df.iloc[i]
                    if not any("Unnamed" in str(x) for x in row if pd.notnull(x)):
                        # Found a likely header row
                        new_columns = self.df.iloc[i].values
                        self.df.columns = [str(c).strip() for c in new_columns]
                        self.df = self.df.iloc[i+1:].reset_index(drop=True)
                        break
            
            # Ensure unique and clean column names
            self.df.columns = [str(c).strip() if pd.notnull(c) and str(c).strip() != "" else f"Col_{i}" 
                              for i, c in enumerate(self.df.columns)]
            
            return self.get_schema_info()
        except Exception as e:
            print(f"Error loading data: {e}")
            raise e

    def get_schema_info(self):
        if self.df is None:
            return None
        
        # Safe sample data conversion (handles NaNs/Infs by converting to null)
        sample_json = self.df.head(5).to_json(orient='records')
        sample_data = json.loads(sample_json)
        
        schema = {
            "rows": len(self.df),
            "columns": list(self.df.columns),
            "data_types": self.df.dtypes.apply(lambda x: str(x)).to_dict(),
            "missing_values": int(self.df.isnull().sum().sum()),
            "sample_data": sample_data
        }
        return schema

    def execute_sql(self, sql_query):
        if self.df is None:
            return None
        
        # Use absolute path for log file
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        log_file = os.path.join(base_dir, "query_log.txt")
        
        with open(log_file, "a") as f:
            f.write("\n" + "="*50 + "\n")
            f.write(f"EXECUTING SQL:\n{sql_query}\n")
        
        try:
            # Explicitly register the dataframe to ensure DuckDB sees it
            duckdb.register('df', self.df)
            result_df = duckdb.query(sql_query).to_df()
            
            # Safe conversion to handle NaNs/Infs
            result_json = result_df.to_json(orient='records')
            result = json.loads(result_json)
            
            with open(log_file, "a") as f:
                f.write(f"SQL Result: {len(result)} rows returned\n")
                if len(result) > 0:
                    f.write(f"Sample: {result[0]}\n")
            
            print(f"SQL Result: {len(result)} rows returned")
            return result
        except Exception as e:
            error_msg = str(e)
            with open(log_file, "a") as f:
                f.write(f"SQL EXECUTION ERROR: {error_msg}\n")
            
            print("="*50)
            print(f"SQL EXECUTION ERROR: {error_msg}")
            print(f"FAILED QUERY: {sql_query}")
            print("="*50)
            return None

    def query_data(self, chart_config):
        # Legacy support, redirecting to SQL if possible or using old logic
        sql = chart_config.get('sql_query')
        if sql:
            return self.execute_sql(sql)
            
        if self.df is None:
            return None
        
        x = chart_config.get('x_axis')
        y = chart_config.get('y_axis')
        agg = chart_config.get('aggregation', 'sum')
        
        if x not in self.df.columns or y not in self.df.columns:
            return None
        
        # Simple aggregation logic
        if agg == 'sum':
            result_df = self.df.groupby(x)[y].sum().reset_index()
        elif agg == 'avg':
            result_df = self.df.groupby(x)[y].mean().reset_index()
        elif agg == 'count':
            result_df = self.df.groupby(x)[y].count().reset_index()
        else:
            result_df = self.df.groupby(x)[y].sum().reset_index()
            
        # Safe conversion to handle NaNs/Infs
        result_json = result_df.to_json(orient='records')
        return json.loads(result_json)

data_service = DataService()
