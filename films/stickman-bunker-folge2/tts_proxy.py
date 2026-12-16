# Runs core/tts/tts_zh.py through this machine's HTTPS proxy (edge-tts/aiohttp ignore HTTPS_PROXY by default).
import os, sys, runpy, certifi, edge_tts
proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
ca = '/root/.ccr/ca-bundle.crt'
if os.path.exists(ca): certifi.where = lambda: ca
_C = edge_tts.Communicate
class C(_C):
    def __init__(self, *a, **k):
        if proxy: k.setdefault('proxy', proxy)
        super().__init__(*a, **k)
edge_tts.Communicate = C
lib = os.environ.get("LIB") or os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")); sys.argv = [lib + '/core/tts/tts_zh.py'] + sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
