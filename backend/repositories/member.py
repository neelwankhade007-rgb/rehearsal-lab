from database import get_connection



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