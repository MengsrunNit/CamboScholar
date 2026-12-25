"""Administration commands. Run with: python -m app.cli create-admin ..."""

import argparse
import sys
from getpass import getpass

from fastapi import HTTPException
from pydantic import ValidationError

from app.db.session import SessionLocal
from app.models.user import UserRole
from app.schemas.auth import RegisterRequest
from app.services.auth_service import register_user


def read_password() -> str:
    # Never a command line argument: those end up in shell history and process lists
    if not sys.stdin.isatty():
        return sys.stdin.readline().rstrip("\n")
    password = getpass("Password: ")
    if getpass("Repeat password: ") != password:
        raise SystemExit("Passwords do not match")
    return password


def create_admin(email: str, username: str, full_name: str) -> None:
    try:
        data = RegisterRequest(
            email=email, username=username, full_name=full_name, password=read_password()
        )
    except ValidationError as error:
        # Only field and message: the default output would print the password
        problems = [f"{e['loc'][0]}: {e['msg']}" for e in error.errors()]
        raise SystemExit("\n".join(problems))

    with SessionLocal() as db:
        try:
            register_user(db, data, role=UserRole.admin)
        except HTTPException as error:
            raise SystemExit(error.detail)

    print(f"Admin created: {data.email}")


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)
    admin = commands.add_parser("create-admin", help="create an administrator account")
    admin.add_argument("--email", required=True)
    admin.add_argument("--username", required=True)
    admin.add_argument("--full-name", required=True)

    args = parser.parse_args(argv)
    create_admin(args.email, args.username, args.full_name)


if __name__ == "__main__":
    main()
