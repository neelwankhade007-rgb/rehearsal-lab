from database import get_connection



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