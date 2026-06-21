"""Generates a concise user manual (.docx) covering every page and feature."""
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

EMERALD = RGBColor(0x0A, 0x76, 0x4F)
DARK = RGBColor(0x1C, 0x1D, 0x21)
GREY = RGBColor(0x55, 0x5A, 0x60)
AMBER = RGBColor(0x8A, 0x5A, 0x00)

doc = Document()
base = doc.styles['Normal']
base.font.name = 'Calibri'; base.font.size = Pt(11); base.font.color.rgb = DARK

def shade(p, hexc):
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), hexc); pPr.append(shd)

def sp(p, before=0, after=5):
    p.paragraph_format.space_before = Pt(before); p.paragraph_format.space_after = Pt(after)

def title(t, s=None):
    p = doc.add_paragraph(); r = p.add_run(t)
    r.bold = True; r.font.size = Pt(22); r.font.color.rgb = EMERALD
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER; sp(p, after=2)
    if s:
        p2 = doc.add_paragraph(); r2 = p2.add_run(s)
        r2.font.size = Pt(12); r2.font.color.rgb = GREY
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER; sp(p2, after=10)

def h1(t):
    p = doc.add_paragraph(); r = p.add_run(t)
    r.bold = True; r.font.size = Pt(15); r.font.color.rgb = EMERALD; sp(p, before=13, after=4)
    pPr = p._p.get_or_add_pPr(); pbdr = OxmlElement('w:pBdr'); b = OxmlElement('w:bottom')
    b.set(qn('w:val'), 'single'); b.set(qn('w:sz'), '6'); b.set(qn('w:space'), '2'); b.set(qn('w:color'), 'CFE6DC')
    pbdr.append(b); pPr.append(pbdr)

def feat(name, desc):
    """A bolded feature name followed by a short description, same paragraph."""
    p = doc.add_paragraph(); p.paragraph_format.left_indent = Inches(0.1)
    rn = p.add_run(f"{name}  "); rn.bold = True; rn.font.color.rgb = DARK
    rd = p.add_run(desc); rd.font.color.rgb = GREY
    sp(p, after=5)

def body(t, color=DARK, italic=False):
    p = doc.add_paragraph(); r = p.add_run(t); r.font.color.rgb = color; r.italic = italic
    sp(p, after=5); return p

def bullet(t):
    p = doc.add_paragraph(style='List Bullet'); p.add_run(t); sp(p, after=3)

def callout(label, text, fill, lc):
    p = doc.add_paragraph(); shade(p, fill)
    rl = p.add_run(f"{label}  "); rl.bold = True; rl.font.color.rgb = lc
    p.add_run(text)
    p.paragraph_format.left_indent = Inches(0.1); p.paragraph_format.right_indent = Inches(0.1)
    sp(p, before=2, after=8)

def keyidea(t): callout("KEY IDEA", t, 'EAF6F0', EMERALD)
def tip(t):     callout("TIP", t, 'EEF1F3', GREY)
def warn(t):    callout("REMEMBER", t, 'FFF6E5', AMBER)

# ===================================================== COVER
title("Madina Munawara Traders", "User Manual — How Every Page & Feature Works")
body("A short, plain-language guide so anyone can start using the system quickly. Read the first two "
     "sections once, then use the page-by-page list as a reference whenever you need it.", GREY)

# ===================================================== BASICS
h1("1. The Basics — Two Types of Login")
feat("Admin (Owner):", "Sees and controls everything. Approves staff work, manages the catalog, money, reports and settings.")
feat("Employee (Staff):", "A limited view for daily work — creating sales/orders, viewing products, marking attendance.")
keyidea("Everything an employee creates is saved as PENDING and does nothing until an Admin approves it. "
        "Stock and money only change AFTER approval. This is the most important idea in the whole system.")

# ===================================================== SCREEN LAYOUT
h1("2. Getting Around the Screen")
feat("Left sidebar:", "Your menu, grouped into sections (People, Catalog, Transactions, etc.). Click any item to open that page.")
feat("Top search (or press Ctrl + K):", "Jump to any page, or find a product, customer or invoice by typing its name.")
feat("Bell icon:", "Your notifications (approval requests, results, low-stock alerts). A red number means unread.")
feat("Your name (top right):", "Click it to Log out.")
feat("Page header:", "Every page shows its title and a main action button (like “+ Add” or “+ New”) on the right.")

# ===================================================== COMMON ACTIONS
h1("3. Actions That Work on Every List Page")
body("Most pages show a table. These controls behave the same everywhere, so learn them once:")
feat("Search box:", "Type to filter the list instantly.")
feat("Column headers:", "Click a heading to sort by it; click again to reverse.")
feat("Filters / dropdowns:", "Narrow the list (e.g. by status).")
feat("Page numbers (bottom):", "Move through long lists.")
feat("Add / Edit / Delete:", "“+ Add” opens a form; each row has Edit and Del buttons (Admin).")
tip("The small grey chip on the right of a toolbar (e.g. “12 records”) tells you how many items match.")

# ===================================================== ADMIN PAGES
h1("4. Admin Pages — What Each One Does")

body("OVERVIEW", EMERALD, italic=True)
feat("Dashboard:", "Your daily snapshot — sales today/this month, pending approvals, low-stock count, money owed to you (receivables) and by you (payables), a 7-day revenue chart, recent sales, and a “needs attention” list. Click any figure to jump to its page.")

body("PEOPLE", EMERALD, italic=True)
feat("Employees:", "Add and manage staff records (name, role, salary, contact).")
feat("Attendance:", "Daily grid of who was present. Use “+ Mark / Edit” to set or fix a day; filter by date or employee.")

body("CATALOG", EMERALD, italic=True)
feat("Categories:", "Groups for your products (e.g. Spares, Machinery). Add/edit/delete.")
feat("Products:", "Your item catalog — name, SKU, prices, unit, images. Use “+ Add Product” for one, or “Import” to add many from a CSV file. A warning icon marks items low on stock.")
feat("Stock / Inventory:", "Live stock levels. “History” shows every movement for an item; “Adjust” corrects a quantity; tick “Low stock only” to see what needs reordering.")

body("PARTIES", EMERALD, italic=True)
feat("Suppliers:", "Companies you buy from, with the balance you owe them (payable).")
feat("Customers:", "People you sell to, with the balance they owe you (receivable). Add one, or “Import” many from CSV.")

body("TRANSACTIONS", EMERALD, italic=True)
feat("Purchases:", "Stock you buy in. Approving a purchase increases stock and what you owe the supplier.")
feat("Sales:", "Invoices to customers. Approving a sale reduces stock and records what the customer owes. Open a sale to Print it or process a Return.")
feat("Distributions:", "Goods sent out (e.g. on a route). Can be billed or free.")
feat("Orders:", "Customer order requests. An approved order has a “Sale” button to convert it into an actual invoice (which moves the stock).")
feat("Payments:", "Money received from customers or paid to suppliers. Updates their balances.")
feat("Expenses:", "Business costs (rent, utilities, fuel). They feed the Profit report.")
feat("Returns:", "Items sent back. Created from an approved Sale or Purchase (the “Return” button) — it restocks the goods and reduces the party’s balance. This page lists all returns.")
feat("Services:", "Repair/service jobs, each with an approval status and a job status (open → in-progress → completed).")

body("CONTROL", EMERALD, italic=True)
feat("Approvals:", "The queue of pending staff submissions. Click “Review” to see details and Approve or Reject. Tick several rows to Approve or Reject them together.")
feat("Reports:", "Tabs for Sales, Purchases, Inventory, Profit, Receivables, Payables, Expenses and Attendance. Set a date range and click “Export CSV” to download.")
feat("Statements:", "A full ledger for one customer or supplier — every invoice and payment with a running balance. Pick the account and date range; export to CSV.")
feat("Notifications:", "Full list of your alerts; mark them read.")
feat("Contacts:", "Inquiries, complaints and feedback you’ve logged; set each to new / read / resolved.")
feat("Audit Logs:", "A record of who did what and when (logins, edits, approvals) — useful for checking activity.")
feat("Settings:", "Business name, phone, tax rate, document number prefixes, and two switches: auto-approve admin entries, and block selling more than you have in stock.")

# ===================================================== EMPLOYEE
h1("5. The Employee (Staff) View")
body("Staff see a simpler menu focused on getting work done:")
feat("Dashboard:", "Their own sales this month, items awaiting approval, today’s attendance, and quick-action buttons.")
feat("Products / Stock:", "View-only — they can see items and stock but not change them.")
feat("New Sale / New Order:", "Create a sale or order. It is saved as PENDING for an Admin to approve.")
feat("Customers:", "Add a customer (also goes for approval).")
feat("My Submissions:", "Track everything they’ve submitted — Pending, Approved or Rejected (with the reason). Rejected items can be edited and re-submitted.")
feat("Attendance:", "Check In at the start of the day and Check Out at the end; worked hours are calculated.")
warn("Until an Admin approves a staff sale or order, it does NOT change stock or balances. Staff can see "
     "it as “Pending” under My Submissions.")

# ===================================================== HOW A SALE FLOWS
h1("6. How a Typical Sale Flows (example)")
bullet("Staff opens “New Sale”, picks the customer, adds product lines, and saves → it becomes Pending.")
bullet("Admin opens Approvals, clicks Review, checks it, and clicks Approve.")
bullet("Stock for those products goes down; the customer’s receivable goes up; the invoice number is issued.")
bullet("Open the sale and click Print to give the customer an invoice (with your logo).")
bullet("When the customer pays, record it under Payments → their balance goes down.")
bullet("View everything for that customer any time under Statements.")

# ===================================================== PRINT
h1("7. Printing an Invoice or Receipt")
body("Open a Sale, Purchase, Order or Distribution (click it in the list or from Approvals), then click "
     "“Print”. Your browser’s print window opens — choose your printer, or “Save as PDF” to keep a "
     "digital copy. The printout shows your logo, business details, items and totals.")

# ===================================================== TIPS
h1("8. Quick Tips")
bullet("Press Ctrl + K anywhere to search pages, products, customers or invoices fast.")
bullet("Red numbers on the bell mean something needs your attention.")
bullet("Use the Dashboard “needs attention” panels to clear pending approvals and low stock quickly.")
bullet("“Receivable” = money customers owe you. “Payable” = money you owe suppliers.")
bullet("If a staff member made a mistake, Reject their submission with a short reason — they can fix and resend it.")

doc.add_paragraph()
p = doc.add_paragraph(); r = p.add_run("Madina Munawara Traders · Kabuta · Machinery · Spares")
r.italic = True; r.font.color.rgb = GREY; r.font.size = Pt(10)
p.alignment = WD_ALIGN_PARAGRAPH.CENTER

out = "User Manual - Madina Munawara Traders.docx"
doc.save(out)
print("Saved:", out)
