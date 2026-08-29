from pipecat.adapters.schemas.function_schema import FunctionSchema
from pipecat.adapters.schemas.tools_schema import ToolsSchema


def function_handler(functions_list: list):
    functions = []
    standard_tools = []

    for func in functions_list:
        func_config = func.get("parameter", {})
        parameters = func_config.get("parameters", {})

        function_schema = FunctionSchema(
            name=func.get("slug", ""),
            description=func_config.get("description", ""),
            properties=parameters.get("properties", {}),
            required=parameters.get("required", []),
        )

        functions.append(function_schema)
        standard_tools.append(function_schema)

    tools = ToolsSchema(standard_tools=standard_tools)

    return (functions, tools)
