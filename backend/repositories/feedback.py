from database import get_connection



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