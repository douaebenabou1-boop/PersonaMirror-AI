
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./MirrorBoost.css";

const API_URL = import.meta.env.VITE_API_URL || "";

export default function MirrorBoost({
  token,
  enabled = false,
}) {
  const [notification, setNotification] = useState(null);
  const [minimized, setMinimized] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const saveControllerRef = useRef(null);

  // ==========================================
  // CHARGEMENT DE LA NOTIFICATION
  // ==========================================

  useEffect(() => {
    setNotification(null);
    setMinimized(false);
    setAcknowledged(false);
    setSaving(false);
    setLoading(false);
    setError("");

    if (!token || !enabled) return;

    const controller = new AbortController();

    async function loadNotification() {
      setLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/api/notifications/daily`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Erreur HTTP ${response.status}`
          );
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (
          data.has_notification &&
          data.notification
        ) {
          setNotification(data.notification);

          setAcknowledged(
            Boolean(data.notification.is_read)
          );

          setMinimized(
            Boolean(data.notification.is_read)
          );
        }

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(
            "[MirrorBoost] Chargement :",
            err
          );
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadNotification();

    return () => {
      controller.abort();
      saveControllerRef.current?.abort();
    };

  }, [token, enabled]);

  // ==========================================
  // MARQUER LE CONSEIL COMME LU
  // ==========================================

  async function acknowledgeNotification() {
    if (!notification || saving || !token || !enabled) {
      return;
    }

    setSaving(true);
    setError("");

    const controller = new AbortController();

    saveControllerRef.current = controller;

    try {
      const response = await fetch(
        `${API_URL}/api/notifications/${notification.id}/read`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            accepted: false,
          }),

          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erreur HTTP ${response.status}`
        );
      }

      if (controller.signal.aborted) return;

      setAcknowledged(true);

      setNotification((previous) =>
        previous
          ? {
              ...previous,
              is_read: true,
            }
          : null
      );

      setMinimized(true);

    } catch (err) {
      if (err.name !== "AbortError") {
        console.error(
          "[MirrorBoost] Sauvegarde :",
          err
        );

        setError(
          "Impossible d'enregistrer le conseil. Réessaie."
        );
      }

    } finally {
      if (!controller.signal.aborted) {
        setSaving(false);
      }

      if (saveControllerRef.current === controller) {
        saveControllerRef.current = null;
      }
    }
  }

  // ==========================================
  // UTILISATEUR NON CONNECTE OU OPTION DESACTIVEE
  // ==========================================

  if (!token || !enabled) {
    return null;
  }

  // ==========================================
  // GENERATION DU CONSEIL EN COURS
  // ==========================================

  if (loading) {
    return createPortal(
      <div
        className="mirrorboost-bubble"
        role="status"
        aria-label="Préparation du conseil"
        title="MirrorBoost prépare ton conseil..."
      >
        <span className="mirrorboost-loading">
          ✨
        </span>
      </div>,
      document.body
    );
  }

  // ==========================================
  // AUCUNE NOTIFICATION DISPONIBLE
  // ==========================================

  if (!notification) {
    return null;
  }

  // ==========================================
  // VERSION REDUITE : BULLE FLOTTANTE
  // ==========================================

  if (minimized) {
    return createPortal(
      <button
        type="button"
        className="mirrorboost-bubble"
        onClick={() => setMinimized(false)}
        aria-label={
          acknowledged
            ? "Relire le conseil MirrorBoost"
            : "Ouvrir le nouveau conseil MirrorBoost"
        }
        title="Ouvrir MirrorBoost"
      >
        <span>
          {acknowledged ? "💜" : "🔔"}
        </span>

        {!acknowledged && (
          <span className="mirrorboost-badge">
            1
          </span>
        )}
      </button>,
      document.body
    );
  }

  // ==========================================
  // VERSION COMPLETE : ALERTE FLOTTANTE
  // ==========================================

  return createPortal(
    <aside
      className="mirrorboost-alert"
      aria-label="Conseil personnalisé MirrorBoost"
      aria-live="polite"
    >

      {/* =====================================
          EN-TETE
      ===================================== */}

      <div className="mirrorboost-header">

        <div className="mirrorboost-brand">
          <span>✨</span>
          <strong>MirrorBoost AI</strong>
        </div>

        <div className="mirrorboost-controls">

          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Réduire la notification"
            title="Réduire"
          >
            −
          </button>

          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Masquer temporairement"
            title="Masquer temporairement"
          >
            ×
          </button>

        </div>
      </div>

      {/* =====================================
          CONTENU DE LA NOTIFICATION
      ===================================== */}

      <div className="mirrorboost-content">

        <div
          className="mirrorboost-emoji"
          aria-hidden="true"
        >
          {notification.emoji || "✨"}
        </div>

        <span className="mirrorboost-label">
          TA MINI-MISSION DU JOUR
        </span>

        <h3>
          {notification.title}
        </h3>

        <p>
          {notification.message}
        </p>

        {/* ===================================
            MINI-DEFI PERSONNALISE
        =================================== */}

        <div className="mirrorboost-mission">

          <strong>
            🎯 Ton petit défi
          </strong>

          <p>
            {notification.mission}
          </p>

        </div>

        {/* ===================================
            CATEGORIE
        =================================== */}

        <span className="mirrorboost-category">
          ✨ {notification.category || "Bien-être"}
        </span>

        {/* ===================================
            MESSAGE APRES CONSULTATION
        =================================== */}

        {acknowledged && (
          <div className="mirrorboost-success">
            💜 Conseil consulté !
            Prends soin de toi, à ton rythme.
          </div>
        )}

        {/* ===================================
            MESSAGE D'ERREUR
        =================================== */}

        {error && (
          <p
            className="mirrorboost-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* ===================================
            BOUTON OK MERCI
        =================================== */}

        <button
          type="button"
          className="mirrorboost-thanks"
          disabled={saving}
          onClick={
            acknowledged
              ? () => setMinimized(true)
              : acknowledgeNotification
          }
        >
          {saving
            ? "Enregistrement..."
            : acknowledged
            ? "Fermer le conseil 💜"
            : "OK, merci pour le conseil 💜"}
        </button>

        {/* ===================================
            CONSULTER PLUS TARD
        =================================== */}

        {!acknowledged && (
          <button
            type="button"
            className="mirrorboost-later"
            onClick={() => setMinimized(true)}
          >
            Je regarderai plus tard
          </button>
        )}

      </div>

    </aside>,
    document.body
  );
}
