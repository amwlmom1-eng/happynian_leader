import re
s=open('face.py').read(); s=re.sub(r'for a,b in \[.*?\]:','for a,b in [(2527,2536.8),(2637,2641)]:',s); exec(s)
