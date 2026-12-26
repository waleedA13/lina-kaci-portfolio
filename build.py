"""Packs the site into one shareable HTML file. Usage: python3 build.py"""
import base64, json, pathlib, re

HERE = pathlib.Path(__file__).parent
TARGET = HERE / "dist" / "lina-kaci-portfolio.html"
PDF = "lina-kaci-resume.pdf"


def inline(name):
    """Return a page with its own styles and scripts written into it."""
    page = (HERE / name).read_text()
    page = re.sub(r'<link rel="stylesheet" href="((?:css|toys)/[^"]+)">', lambda m: f"<style>\n{(HERE / m[1]).read_text()}</style>", page)
    return re.sub(r'<script src="([^"]+)"></script>', lambda m: f"<script>\n{(HERE / m[1]).read_text()}</script>", page)


# The resume travels inside the portfolio and opens in its own tab, so it needs no way back.
pdf = base64.b64encode((HERE / PDF).read_bytes()).decode()
resume = inline("resume.html").replace(f'href="{PDF}"', f'href="data:application/pdf;base64,{pdf}"')
resume = re.sub(r'\s*<a class="tools__back".*?</a>', "", resume)
# "</" is escaped so the resume's own closing tags cannot end this script
escaped = json.dumps(resume).replace("</", "<\\/")
opener = f"""<script>
(() => {{
  const page = {escaped};
  const url = URL.createObjectURL(new Blob([page], {{ type: 'text/html' }}));
  document.querySelectorAll('a[href="resume.html"]').forEach(a => {{ a.href = url; a.target = '_blank'; }});
}})();
</script>
</body>"""

page = inline("index.html")
head, tail = page.rsplit("</body>", 1)
TARGET.parent.mkdir(exist_ok=True)
TARGET.write_text(head + opener + tail)
print(f"{TARGET.relative_to(HERE)}: {TARGET.stat().st_size // 1024} KB")
