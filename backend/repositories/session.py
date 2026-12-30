from database import get_connection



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