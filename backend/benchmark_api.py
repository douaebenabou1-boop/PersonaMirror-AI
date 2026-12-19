
import time
import json
import requests
import statistics
from getpass import getpass

BASE_URL = "http://127.0.0.1:8000"

email = input("Email PersonaMirror : ")
password = getpass("Mot de passe : ")

login = requests.post(
    f"{BASE_URL}/api/auth/login",
    json={
        "email": email,
        "password": password
    },
    timeout=30
)

login.raise_for_status()

token = login.json()["access_token"]

headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

questions = [
    "Bonjour",
    "Comment puis-je mieux organiser ma journée ?",
    "Comment atteindre mes objectifs professionnels ?",
    "Propose-moi trois idées de projets en intelligence artificielle.",
    "Comment améliorer ma confiance en moi ?"
]

results = []

for i, question in enumerate(questions, 1):

    print("\n" + "=" * 60)
    print(f"TEST {i}/{len(questions)}")
    print(f"Question : {question}")
    print("=" * 60)

    start = time.perf_counter()
    ttft = None
    completed = False

    try:

        with requests.post(
            f"{BASE_URL}/api/chat/stream",
            headers=headers,
            json={
                "message": question,
                "persona": "rational",
                "session_id": None,
                "profile_id": None,
                "save_emotion": False
            },
            stream=True,
            timeout=180
        ) as response:

            response.raise_for_status()

            print(
                f"Connexion API : "
                f"{time.perf_counter() - start:.2f} s"
            )

            for line in response.iter_lines(
                chunk_size=1
            ):

                if not line:
                    continue

                line = line.decode("utf-8")

                if not line.startswith("data:"):
                    continue

                data = json.loads(line[5:].strip())

                event_type = data.get("type")

                if event_type == "delta":

                    content = data.get("content", "")

                    if content:

                        if ttft is None:
                            ttft = time.perf_counter() - start

                        print(
                            content,
                            end="",
                            flush=True
                        )

                elif event_type == "done":
                    completed = True
                    break

                elif event_type == "error":
                    raise RuntimeError(str(data))

        total = time.perf_counter() - start

        if ttft is None or not completed:
            raise RuntimeError("Streaming incomplet")

        print("\n")
        print(f"TTFT API : {ttft:.2f} s")
        print(f"Latence totale API : {total:.2f} s")

        results.append({
            "ttft": ttft,
            "total": total
        })

    except Exception as error:

        print(f"\nErreur : {error}")

print("\n" + "=" * 60)
print("RESULTATS GLOBAUX API")
print("=" * 60)

if results:

    print(
        f"TTFT moyen : "
        f"{statistics.mean(r['ttft'] for r in results):.2f} s"
    )

    print(
        f"Latence moyenne : "
        f"{statistics.mean(r['total'] for r in results):.2f} s"
    )

print(f"Tests reussis : {len(results)}/{len(questions)}")
