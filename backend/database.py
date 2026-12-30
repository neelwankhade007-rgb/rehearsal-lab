import sqlite3

connection = sqlite3.connect("rehearsal.db")
cursor = connection.cursor()

def get_connection():
    connection = sqlite3.connect("rehearsal.db")
    connection.execute("PRAGMA foreign_keys = ON")
    return connection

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
    connection = get_connection()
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
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM groups")
    rows = cursor.fetchall()

    connection.close()

    return rows

def fetch_group(group_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "SELECT * FROM groups WHERE id = ?",
        (group_id,)
    )

    row = cursor.fetchone()

    connection.close()

    return row

def update_group(group_id: int, name: str, description: str):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE groups SET name = ?, description = ? WHERE id = ?",
        (name, description, group_id)
    )

    affected_rows = cursor.rowcount

    connection.commit()
    connection.close()

    return affected_rows

def delete_group(group_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM groups WHERE id = ?",
        (group_id,)
    )

    affected_rows = cursor.rowcount

    connection.commit()
    connection.close()

    return affected_rows

