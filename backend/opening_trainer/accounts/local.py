"""Der automatische lokale Nutzer in der Konten-Datenbank (die App hat kein Login).

Seine ``user_id`` kommt aus ``<data>/local-user.json`` (L1, ``warehouse.users.local_user``); die Datei wird
übernommen, nie neu erzeugt, solange sie existiert. ``users`` erhält eine Zeile mit derselben ID und
``is_local = true``. Steht dort schon ein anderer lokaler Nutzer, bricht der Start mit einer klaren Meldung ab,
statt still zwei Identitäten zu führen.
"""

from __future__ import annotations

import uuid

from sqlalchemy import select

from ..warehouse import users as wh_users
from . import db, models


class IdentityConflict(RuntimeError):
    """``local-user.json`` und die Konten-Datenbank nennen verschiedene lokale Nutzer."""


def ensure_local_user(url: str | None = None) -> uuid.UUID:
    user = wh_users.local_user()
    with db.session(url) as s:
        row = s.scalar(select(models.User).where(models.User.is_local.is_(True)))
        if row is not None:
            if row.id != user.user_id:
                raise IdentityConflict(
                    f"Lokaler Nutzer {row.id} in der Konten-Datenbank passt nicht zu {user.user_id} aus "
                    f"{wh_users.local_user_path()}; eine der beiden Angaben prüfen"
                )
            return row.id
        s.add(
            models.User(
                id=user.user_id,
                display_name=user.display_name,
                time_zone=user.time_zone,
                is_local=True,
                created_at=user.created_at,
            )
        )
    return user.user_id
