import sqlite3

connection = sqlite3.connect("rehearsal.db")
cursor = connection.cursor()

cursor.execute("""
    CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL
    )
""")

connection.commit()
connection.close()

def insert_group(name: str, description: str) -> int:
    connection = sqlite3.connect("rehearsal.db")
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO groups (name, description) VALUES (?, ?)",
        (name, description)
    )

    group_id = cursor.lastrowid
    if group_id is None:
        connection.close()
        raise RuntimeError("Failed to retrieve inserted group ID")

    connection.commit()
    connection.close()

    return group_id

def fetch_all_groups():
    connection = sqlite3.connect("rehearsal.db")
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM groups")
    rows = cursor.fetchall()

    connection.close()

    return rows

def fetch_group(group_id: int):
    connection = sqlite3.connect("rehearsal.db")
    cursor = connection.cursor()

    cursor.execute(
        "SELECT * FROM groups WHERE id = ?",
        (group_id,)
    )

    row = cursor.fetchone()

    connection.close()

    return row