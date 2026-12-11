"use client";

import { FormEvent, useState } from "react";

const LOOPS_FORM_URL =
  "https://app.loops.so/api/newsletter-form/cm6my2mby00h8xs71fqbzooe5";
const RATE_LIMIT_KEY = "loops-form-timestamp";
const RATE_LIMIT_MS = 60_000;
const RATE_LIMIT_MESSAGE =
  "Trop d'inscriptions, réessaie dans quelques instants.";
const DEFAULT_ERROR_MESSAGE = "Oups! Une erreur est survenue, réessaie.";

type Status = "idle" | "loading" | "success" | "error";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState(DEFAULT_ERROR_MESSAGE);

  const showError = (message: string) => {
    setErrorMessage(message);
    setStatus("error");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const now = Date.now();
    const previous = localStorage.getItem(RATE_LIMIT_KEY);
    if (previous && Number(previous) + RATE_LIMIT_MS > now) {
      showError(RATE_LIMIT_MESSAGE);
      return;
    }
    localStorage.setItem(RATE_LIMIT_KEY, String(now));

    setStatus("loading");

    try {
      const res = await fetch(LOOPS_FORM_URL, {
        method: "POST",
        body: `userGroup=&mailingLists=&email=${encodeURIComponent(email)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (res.ok) {
        setEmail("");
        setStatus("success");
        return;
      }

      const data = await res.json().catch(() => ({}));
      showError(data.message || res.statusText || DEFAULT_ERROR_MESSAGE);
    } catch (error) {
      if (error instanceof Error && error.message === "Failed to fetch") {
        showError(RATE_LIMIT_MESSAGE);
        return;
      }
      localStorage.setItem(RATE_LIMIT_KEY, "");
      showError(
        error instanceof Error && error.message
          ? error.message
          : DEFAULT_ERROR_MESSAGE,
      );
    }
  };

  const reset = () => {
    setErrorMessage(DEFAULT_ERROR_MESSAGE);
    setStatus("idle");
  };

  return (
    <div className="my-12 py-20 bg-gray-100 rounded-md px-4">
      <div className="flex flex-col items-center space-y-4">
        <h3 className="text-lg font-medium">Abonne-toi à l&apos;infolettre</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 text-center">
          Reçois mes nouveaux outils et articles directement dans tes courriels.
        </p>

        <div className="w-full flex flex-col items-center">
          {status === "idle" || status === "loading" ? (
            <form
              onSubmit={handleSubmit}
              className="flex w-full flex-col items-center justify-center gap-2 md:flex-row md:gap-0"
            >
              <input
                type="email"
                name="email"
                required
                placeholder="toi@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
                className="w-full min-w-[100px] rounded-md border border-gray-300 bg-white px-3 py-2 text-center text-sm text-black shadow-sm md:mr-2.5 md:max-w-[300px] md:text-left"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="flex h-[38px] w-full items-center justify-center whitespace-nowrap rounded-md bg-black px-[17px] text-sm font-medium text-white shadow-sm disabled:cursor-wait md:w-auto"
              >
                {status === "loading" ? "Un instant..." : "Je m'abonne"}
              </button>
            </form>
          ) : (
            <>
              {status === "success" ? (
                <p className="text-sm text-black">Merci :)</p>
              ) : (
                <p className="text-sm text-red-700">{errorMessage}</p>
              )}
              <button
                type="button"
                onClick={reset}
                className="mt-2.5 text-sm text-gray-500 hover:underline"
              >
                &larr; Retour
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
