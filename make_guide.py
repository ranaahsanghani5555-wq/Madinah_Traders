"""Generates a click-by-click Word guide for running the app locally in Chrome."""
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

EMERALD = RGBColor(0x0A, 0x76, 0x4F)
DARK = RGBColor(0x1C, 0x1D, 0x21)
GREY = RGBColor(0x55, 0x5A, 0x60)
RED = RGBColor(0xB9, 0x1C, 0x1C)
AMBER = RGBColor(0x8A, 0x5A, 0x00)

doc = Document()

# Base font
style = doc.styles['Normal']
style.font.name = 'Calibri'
style.font.size = Pt(11)
style.font.color.rgb = DARK

def shade(paragraph, hex_color):
    pPr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hex_color)
    pPr.append(shd)

def space(p, before=0, after=6):
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)

def title(text, sub=None):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = True; r.font.size = Pt(22); r.font.color.rgb = EMERALD
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    space(p, after=2)
    if sub:
        p2 = doc.add_paragraph()
        r2 = p2.add_run(sub)
        r2.font.size = Pt(12); r2.font.color.rgb = GREY
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        space(p2, after=10)

def h1(text):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = True; r.font.size = Pt(15); r.font.color.rgb = EMERALD
    space(p, before=14, after=4)
    # bottom border
    pPr = p._p.get_or_add_pPr()
    pbdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '2'); bottom.set(qn('w:color'), 'CFE6DC')
    pbdr.append(bottom); pPr.append(pbdr)

def h2(text):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = True; r.font.size = Pt(12.5); r.font.color.rgb = DARK
    space(p, before=8, after=2)

def body(text, bold=False, color=DARK):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = bold; r.font.color.rgb = color
    space(p, after=5)
    return p

def step(num, text):
    p = doc.add_paragraph()
    rn = p.add_run(f"  {num}.  ")
    rn.bold = True; rn.font.color.rgb = EMERALD; rn.font.size = Pt(11)
    rt = p.add_run(text)
    p.paragraph_format.left_indent = Inches(0.1)
    space(p, after=6)
    return p

def add_runs(p, parts):
    """parts: list of (text, bold, mono)"""
    for text, bold, mono in parts:
        r = p.add_run(text)
        r.bold = bold
        if mono:
            r.font.name = 'Consolas'
            r.font.color.rgb = EMERALD
    return p

def command(cmd):
    p = doc.add_paragraph()
    shade(p, 'F1F5F4')
    r = p.add_run(cmd)
    r.font.name = 'Consolas'; r.font.size = Pt(11); r.font.color.rgb = DARK
    p.paragraph_format.left_indent = Inches(0.15)
    space(p, before=2, after=8)

def callout(label, text, fill, label_color):
    p = doc.add_paragraph()
    shade(p, fill)
    rl = p.add_run(f"{label}  ")
    rl.bold = True; rl.font.color.rgb = label_color
    rt = p.add_run(text)
    rt.font.color.rgb = DARK
    p.paragraph_format.left_indent = Inches(0.1)
    p.paragraph_format.right_indent = Inches(0.1)
    space(p, before=2, after=8)

def tip(text):    callout("TIP", text, 'EAF6F0', EMERALD)
def warn(text):   callout("IMPORTANT", text, 'FFF6E5', AMBER)
def note(text):   callout("NOTE", text, 'EEF1F3', GREY)

# ============================================================ COVER
title("Madina Munawara Traders", "How to Run the App in Google Chrome on Your Own Computer")
p = doc.add_paragraph()
r = p.add_run("A complete, click-by-click guide — no technical knowledge needed")
r.italic = True; r.font.color.rgb = GREY; r.font.size = Pt(11)
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
space(p, after=10)

body("This guide shows you how to open and use the program by yourself, in Google Chrome, "
     "without any temporary website link and without Claude Code. You only set things up "
     "once; after that, starting it takes about 30 seconds.", color=GREY)

note("Do the steps in order the first time. Parts 1 to 3 are ONE-TIME setup. After that, you "
     "only repeat Part 4 and Part 5 whenever you want to use the program.")

# ============================================================ WHAT YOU NEED
h1("What You Need")
step("a", "A Windows computer (the program folder is already on your Desktop).")
step("b", "An internet connection for ONE download (Node.js) — needed only the first time.")
step("c", "Google Chrome (you already have this).")
step("d", "About 15 minutes for the first-time setup.")

# ============================================================ PART 1
h1("PART 1 — Install Node.js  (one time only)")
body("Node.js is the free engine that runs the program. You install it once and never touch it again.")
step(1, "Open Google Chrome.")
p = step(2, "")
add_runs(p, [("In the address bar at the top, type ", False, False),
             ("nodejs.org", False, True),
             (" and press ", False, False), ("Enter", True, False), (".", False, False)])
step(3, "You will see a big green button that says “LTS” (it means the stable version). Click it. A file will download.")
step(4, "When the download finishes, click the downloaded file at the bottom of Chrome (it ends in “.msi”).")
step(5, "An installer window opens. Just keep clicking the “Next” button — accept the agreement, and leave every option as it already is.")
step(6, "Click “Install”. If Windows asks “Do you want to allow this app to make changes?”, click “Yes”.")
step(7, "When it says it is finished, click “Finish”.")
tip("That’s it — Node.js is installed forever. You will not need to do Part 1 again.")

# ============================================================ PART 2
h1("PART 2 — Open the Project Folder in a Command Window  (one time, then reused)")
body("A “command window” (called PowerShell) is where you type the start commands. Here is the easy way to open it inside the right folder.")
step(1, "Open File Explorer (the yellow folder icon on your taskbar).")
p = step(2, "")
add_runs(p, [("Go to your ", False, False), ("Desktop", True, False),
             (" and open the folder named ", False, False),
             ("Madinah Munawrah Traders", True, False), (".", False, False)])
step(3, "Click once in the white address bar at the top of the window (where the folder name is shown). The text will highlight in blue.")
p = step(4, "")
add_runs(p, [("Type the word ", False, False), ("powershell", False, True),
             (" over the highlighted text and press ", False, False), ("Enter", True, False), (".", False, False)])
step(5, "A dark blue or black window opens. This is your command window. It is already pointed at the correct folder. Leave it open.")
tip("Remember this trick — you will use it every time you start the program: open the folder, "
    "type “powershell” in the address bar, press Enter.")

# ============================================================ PART 3
h1("PART 3 — Install the Program’s Parts  (one time only)")
body("This downloads the small building blocks the program needs. It can take 3–8 minutes the first time. You only do this once.")
step(1, "Click inside the command window you just opened so your typing goes there.")
p = step(2, "")
add_runs(p, [("Type this exactly, then press ", False, False), ("Enter", True, False), (":", False, False)])
command("npm run install:all")
step(3, "Wait. You will see lots of text scrolling — that is normal. It is finished when the scrolling stops and you can type again (you’ll see the blinking cursor on a new line).")
warn("Do not close the window while it is still scrolling. Let it finish completely.")
tip("If you see some yellow “warning” messages, ignore them — warnings are normal and harmless. "
    "Only red “error” messages would matter.")

# ============================================================ PART 4
h1("PART 4 — Start the Program  (do this every time you want to use it)")
body("The program has two parts that must both be running: the “engine” and the “screen”. You will open TWO command windows — one for each.")

h2("Window 1 — Start the engine")
step(1, "Use the command window that is already open (or open a new one with the Part 2 trick).")
p = step(2, "")
add_runs(p, [("Type this and press ", False, False), ("Enter", True, False), (":", False, False)])
command("npm run dev:backend")
p = step(3, "")
add_runs(p, [("Wait a few seconds until you see a line that says ", False, False),
             ("API listening on http://localhost:5000", False, True), (".", False, False)])
step(4, "Leave this window open. Do NOT close it — the engine must keep running.")

h2("Window 2 — Start the screen")
step(5, "Open a SECOND command window: go back to File Explorer in the Madinah Munawrah Traders folder, click the address bar, type “powershell”, and press Enter again.")
p = step(6, "")
add_runs(p, [("In this new window, type this and press ", False, False), ("Enter", True, False), (":", False, False)])
command("npm run dev:frontend")
p = step(7, "")
add_runs(p, [("Wait until you see ", False, False),
             ("Local:  http://localhost:5173/", False, True), (".", False, False)])
step(8, "Leave this window open too. You now have two windows running side by side. That’s correct.")

note("Both windows must stay open the whole time you use the program. Think of them as the program’s "
     "power switches — closing a window turns that part off.")

# ============================================================ PART 5
h1("PART 5 — Open the Program in Google Chrome")
step(1, "Open Google Chrome.")
p = step(2, "")
add_runs(p, [("Click the address bar, type ", False, False), ("localhost:5173", False, True),
             (" and press ", False, False), ("Enter", True, False), (".", False, False)])
step(3, "The Madina Munawara Traders login screen appears, with the green logo.")
step(4, "Type the email and password from the box below, then click “Sign in”.")

# Credentials table
h2("Login details")
table = doc.add_table(rows=3, cols=3)
table.style = 'Light Grid Accent 1'
hdr = table.rows[0].cells
for i, t in enumerate(["Role", "Email", "Password"]):
    run = hdr[i].paragraphs[0].add_run(t); run.bold = True
rows = [
    ("Owner / Admin", "admin@madinatraders.com", "Admin@123"),
    ("Staff / Employee", "employee@madinatraders.com", "User@123"),
]
for ri, (a, b, c) in enumerate(rows, start=1):
    cells = table.rows[ri].cells
    cells[0].paragraphs[0].add_run(a)
    rb = cells[1].paragraphs[0].add_run(b); rb.font.name = 'Consolas'
    rc = cells[2].paragraphs[0].add_run(c); rc.font.name = 'Consolas'
doc.add_paragraph()
tip("Use the Admin login to see everything. The Employee login shows the limited staff view.")

# ============================================================ PART 6
h1("PART 6 — How to Stop the Program")
step(1, "Close the Chrome tab (optional).")
p = step(2, "")
add_runs(p, [("Click on ", False, False), ("each", True, False),
             (" of the two command windows and press ", False, False),
             ("Ctrl + C", True, False),
             (" on the keyboard (hold Ctrl, tap C). Then close the windows.", False, False)])
body("That fully stops the program. Nothing keeps running in the background.")

# ============================================================ PART 7
h1("PART 7 — Running It Again Next Time  (the 30-second version)")
body("Once the one-time setup (Parts 1–3) is done, this is all you do from now on:")
step(1, "Open the Madinah Munawrah Traders folder → type “powershell” in the address bar → Enter.")
p = step(2, "")
add_runs(p, [("Type ", False, False), ("npm run dev:backend", False, True),
             (" → wait for “API listening…”.", False, False)])
step(3, "Open a second window the same way.")
p = step(4, "")
add_runs(p, [("Type ", False, False), ("npm run dev:frontend", False, True),
             (" → wait for “Local: http://localhost:5173/”.", False, False)])
p = step(5, "")
add_runs(p, [("Open Chrome → ", False, False), ("localhost:5173", False, True), (" → log in.", False, False)])

# ============================================================ DATA NOTE
h1("About Your Data  (please read)")
warn("In this easy mode, the information you enter (sales, customers, etc.) is TEMPORARY. It is "
     "cleared every time you stop and restart the engine window. This mode is perfect for "
     "learning and trying the program.")
body("When you are ready to use it for real and keep your data permanently, you have two options. "
     "Tell your developer (or ask Claude Code) to set ONE of these up — it’s a small one-time change:")
step("•", "Free online database (MongoDB Atlas) — keeps your data safely in the cloud, no install. Recommended.")
step("•", "Install MongoDB on this computer — keeps data on the PC.")
note("Either option just changes one line in a settings file. After that, everything in this guide "
     "works exactly the same, but your data stays forever.")

# ============================================================ TROUBLESHOOTING
h1("If Something Goes Wrong  (simple fixes)")

h2("“npm is not recognized” or “node is not recognized”")
body("Node.js isn’t installed yet, or the window was open before you installed it. Close all command "
     "windows, then do Part 1 again, restart the computer, and open a fresh window.")

h2("The Chrome page is blank or says “can’t reach this site”")
body("One of the two command windows isn’t running. Make sure BOTH windows are open and that the "
     "first one shows “API listening on http://localhost:5000” and the second shows "
     "“Local: http://localhost:5173/”. Then refresh Chrome.")

h2("“Port already in use” message")
body("The program is already running in another window, or from before. Close all command windows "
     "(or restart the computer) and start again from Part 4.")

h2("Login doesn’t work")
body("Make sure the first window (the engine) finished starting and shows the demo accounts. Type the "
     "email and password exactly as in the table — they are case-sensitive (capital A in Admin@123).")

h2("It’s slow the very first time")
body("The first start after Part 3 can take an extra minute while it prepares. This is normal and only "
     "happens once.")

doc.add_paragraph()
p = doc.add_paragraph()
r = p.add_run("Madina Munawara Traders · Kabuta · Machinery · Spares")
r.italic = True; r.font.color.rgb = GREY; r.font.size = Pt(10)
p.alignment = WD_ALIGN_PARAGRAPH.CENTER

out = "How to Run - Madina Munawara Traders (Chrome Guide).docx"
doc.save(out)
print("Saved:", out)
