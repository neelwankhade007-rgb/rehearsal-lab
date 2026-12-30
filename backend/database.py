import sqlite3

connection = sqlite3.connect("rehearsal.db")
cursor = connection.cursor()


def get_connection():
    connection = sqlite3.connect("rehearsal.db")
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


# Groups Table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL
    )
""")


# Members Table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        FOREIGN KEY (group_id) REFERENCES groups(id)
            ON DELETE CASCADE
    )
""")


# Sessions Table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        scheduled_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'scheduled'
            CHECK(status IN ('scheduled', 'completed', 'cancelled')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES groups(id)
            ON DELETE CASCADE
    )
""")


# Recordings Table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS recordings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        original_filename TEXT NOT NULL,
        stored_filename TEXT NOT NULL UNIQUE,
        file_size INTEGER NOT NULL,
        content_type TEXT NOT NULL,
        uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id)
            ON DELETE CASCADE
    )
""")


# Feedback Table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recording_id INTEGER NOT NULL,
        timestamp_seconds REAL NOT NULL
            CHECK(timestamp_seconds >= 0),
        comment TEXT NOT NULL,
        is_resolved INTEGER NOT NULL DEFAULT 0
            CHECK(is_resolved IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (recording_id) REFERENCES recordings(id)
            ON DELETE CASCADE
    )
""")

connection.commit()
connection.close()


# GROUPS FUNCTIONS -----------------------------------


def insert_group(name: str, description: str) -> int:
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO groups (name, description) VALUES (?, ?)", (name, description)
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

    cursor.execute("SELECT * FROM groups WHERE id = ?", (group_id,))

    row = cursor.fetchone()

    connection.close()

    return row


def update_group(group_id: int, name: str, description: str):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE groups SET name = ?, description = ? WHERE id = ?",
        (name, description, group_id),
    )

    affected_rows = cursor.rowcount

    connection.commit()
    connection.close()

    return affected_rows


def delete_group(group_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("DELETE FROM groups WHERE id = ?", (group_id,))

    affected_rows = cursor.rowcount

    connection.commit()
    connection.close()

    return affected_rows


def insert_member(group_id: int, name: str, role: str):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO members (group_id, name, role) VALUES (?, ?, ?)",
        (group_id, name, role),
    )

    member_id = cursor.lastrowid
    if member_id is None:
        connection.close()
        raise RuntimeError("Failed to retrieve inserted member ID")

    connection.commit()
    connection.close()

    return member_id


# MEMBERS FUNCTIONS -----------------------------------


def fetch_all_members(group_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM members WHERE group_id = ?", (group_id,))

    rows = cursor.fetchall()
    connection.close()

    return rows


def fetch_member(group_id: int, member_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "SELECT * FROM members WHERE group_id = ? AND id = ?", (group_id, member_id)
    )

    row = cursor.fetchone()
    connection.close()

    return row


def update_member(group_id: int, member_id: int, name: str, role: str):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE members SET name = ?, role = ? WHERE group_id = ? AND id = ?",
        (name, role, group_id, member_id),
    )

    affected_rows = cursor.rowcount
    connection.commit()
    connection.close()

    return affected_rows


def delete_member(group_id: int, member_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM members WHERE group_id = ? AND id = ?", (group_id, member_id)
    )

    affected_rows = cursor.rowcount
    connection.commit()
    connection.close()

    return affected_rows


# SESSION FUNCTIONS -----------------------------------


def insert_session(group_id: int, title: str, description: str, scheduled_at: str):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """INSERT INTO sessions
        (group_id, title, description, scheduled_at)
        VALUES (?, ?, ?, ?)""",
        (group_id, title, description, scheduled_at),
    )

    session_id = cursor.lastrowid

    connection.commit()
    connection.close()

    return session_id


def fetch_all_sessions(group_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM sessions WHERE group_id = ?", (group_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def fetch_session(group_id: int, session_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "SELECT * FROM sessions WHERE group_id = ? AND id = ?", (group_id, session_id)
    )

    row = cursor.fetchone()
    connection.close()
    return row


def update_session(
    group_id: int,
    session_id: int,
    title: str,
    description: str,
    scheduled_at: str,
    status: str,
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """UPDATE sessions
        SET title = ?, description = ?, scheduled_at = ?, status = ?
        WHERE group_id = ? AND id = ?""",
        (title, description, scheduled_at, status, group_id, session_id),
    )

    affected_rows = cursor.rowcount
    connection.commit()
    connection.close()
    return affected_rows


def delete_session(group_id: int, session_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM sessions WHERE group_id = ? AND id = ?", (group_id, session_id)
    )

    affected_rows = cursor.rowcount
    connection.commit()
    connection.close()
    return affected_rows


# RECORDINGS FUNCTIONS -----------------------------------


def insert_recording(
    session_id: int,
    original_filename: str,
    stored_filename: str,
    file_size: int,
    content_type: str,
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO recordings (
                session_id, original_filename,
                stored_filename, file_size, content_type
            ) VALUES (?, ?, ?, ?, ?)
        """,
            (session_id, original_filename, stored_filename, file_size, content_type),
        )

        recording_id = cursor.lastrowid
        connection.commit()

        return recording_id

    finally:
        connection.close()


def fetch_all_recordings(session_id: int):
    connection = get_connection()
    try:
        return connection.execute(
            "SELECT * FROM recordings WHERE session_id = ?", (session_id,)
        ).fetchall()
    finally:
        connection.close()


def fetch_recording(session_id: int, recording_id: int):
    connection = get_connection()
    try:
        return connection.execute(
            "SELECT * FROM recordings WHERE session_id = ? AND id = ?",
            (session_id, recording_id),
        ).fetchone()
    finally:
        connection.close()


def delete_recording(session_id: int, recording_id: int):
    connection = get_connection()
    try:
        cursor = connection.execute(
            "DELETE FROM recordings WHERE session_id = ? AND id = ?",
            (session_id, recording_id),
        )
        connection.commit()
        return cursor.rowcount
    finally:
        connection.close()


# FEEDBACK FUNCTIONS -----------------------------------


def insert_feedback(recording_id: int, timestamp_seconds: float, comment: str):
    connection = get_connection()

    try:
        cursor = connection.execute(
            """INSERT INTO feedback
            (recording_id, timestamp_seconds, comment)
            VALUES (?, ?, ?)""",
            (recording_id, timestamp_seconds, comment),
        )

        connection.commit()
        return cursor.lastrowid
    finally:
        connection.close()


def fetch_all_feedback(recording_id: int):
    connection = get_connection()

    try:
        return connection.execute(
            """SELECT * FROM feedback
            WHERE recording_id = ?
            ORDER BY timestamp_seconds ASC""",
            (recording_id,),
        ).fetchall()
    finally:
        connection.close()


def fetch_feedback(recording_id: int, feedback_id: int):
    connection = get_connection()

    try:
        return connection.execute(
            "SELECT * FROM feedback WHERE recording_id = ? AND id = ?",
            (recording_id, feedback_id),
        ).fetchone()
    finally:
        connection.close()


def update_feedback(
    recording_id: int,
    feedback_id: int,
    timestamp_seconds: float,
    comment: str,
    is_resolved: bool,
):
    connection = get_connection()

    try:
        cursor = connection.execute(
            """UPDATE feedback
            SET timestamp_seconds = ?, comment = ?, is_resolved = ?
            WHERE recording_id = ? AND id = ?""",
            (timestamp_seconds, comment, int(is_resolved), recording_id, feedback_id),
        )

        connection.commit()
        return cursor.rowcount
    finally:
        connection.close()


def update_feedback_status(recording_id: int, feedback_id: int, is_resolved: bool):
    connection = get_connection()

    try:
        cursor = connection.execute(
            """UPDATE feedback SET is_resolved = ?
            WHERE recording_id = ? AND id = ?""",
            (int(is_resolved), recording_id, feedback_id),
        )

        connection.commit()
        return cursor.rowcount
    finally:
        connection.close()


def delete_feedback(recording_id: int, feedback_id: int):
    connection = get_connection()

    try:
        cursor = connection.execute(
            "DELETE FROM feedback WHERE recording_id = ? AND id = ?",
            (recording_id, feedback_id),
        )

        connection.commit()
        return cursor.rowcount
    finally:
        connection.close()
