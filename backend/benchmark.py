import time
import statistics
import ollama

MODEL = "qwen2.5:3b"

client = ollama.Client(
    host="http://127.0.0.1:11434"
)

QUESTIONS = [
    "Bonjour",
    "Comment puis-je mieux organiser ma journée ?",
    "Comment atteindre mes objectifs professionnels ?",
    "Propose-moi trois idées de projets en intelligence artificielle.",
    "Comment améliorer ma confiance en moi ?"
]

results = []


def benchmark(question):

    start = time.perf_counter()

    first_token = None
    full_response = ""
    last_chunk = None

    stream = client.chat(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "Tu es un assistant bienveillant. "
                    "Réponds en français de manière concise."
                )
            },
            {
                "role": "user",
                "content": question
            }
        ],
        stream=True,
        keep_alive="30m",
        options={
            "num_predict": 200,
            "num_ctx": 4096
        }
    )

    for chunk in stream:

        last_chunk = chunk
        content = chunk.message.content or ""

        if content:

            if first_token is None:
                first_token = time.perf_counter() - start

            full_response += content

            print(content, end="", flush=True)

    total_time = time.perf_counter() - start

    if first_token is None:
        raise RuntimeError("Aucun texte généré.")

    tokens = last_chunk.eval_count or 0
    eval_duration = last_chunk.eval_duration or 0

    speed = (
        tokens / (eval_duration / 1e9)
        if eval_duration > 0 else 0
    )

    print("\n")
    print(f"TTFT : {first_token:.2f} s")
    print(f"Temps total : {total_time:.2f} s")
    print(f"Tokens generes : {tokens}")
    print(f"Vitesse : {speed:.2f} tokens/s")

    return {
        "ttft": first_token,
        "total": total_time,
        "speed": speed
    }


print("=" * 60)
print("PERSONAMIRROR AI - BENCHMARK OLLAMA")
print("=" * 60)

for i, question in enumerate(QUESTIONS, 1):

    print(f"\nTEST {i}/{len(QUESTIONS)}")
    print(f"Question : {question}")
    print("-" * 60)

    try:
        result = benchmark(question)
        results.append(result)

    except Exception as error:
        print(f"Erreur : {error}")

if results:

    print("\n" + "=" * 60)
    print("RESULTATS GLOBAUX")
    print("=" * 60)

    print(
        f"TTFT moyen : "
        f"{statistics.mean(r['ttft'] for r in results):.2f} s"
    )

    print(
        f"Latence moyenne : "
        f"{statistics.mean(r['total'] for r in results):.2f} s"
    )

    print(
        f"Vitesse moyenne : "
        f"{statistics.mean(r['speed'] for r in results):.2f} tokens/s"
    )

    print(f"Tests reussis : {len(results)}/{len(QUESTIONS)}")