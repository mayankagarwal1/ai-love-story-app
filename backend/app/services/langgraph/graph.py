from langgraph.graph import StateGraph, END
from app.services.langgraph.nodes.emotion import StoryState, emotion_node
from app.services.langgraph.nodes.style import style_node
from app.services.langgraph.nodes.story import story_node
from app.services.langgraph.nodes.formatter import formatter_node

def build_story_graph():
    graph = StateGraph(StoryState)

    graph.add_node("emotion", emotion_node)
    graph.add_node("style", style_node)
    graph.add_node("story", story_node)
    graph.add_node("formatter", formatter_node)

    graph.set_entry_point("emotion")
    graph.add_edge("emotion", "style")
    graph.add_edge("style", "story")
    graph.add_edge("story", "formatter")
    graph.add_edge("formatter", END)

    return graph.compile()

story_pipeline = build_story_graph()