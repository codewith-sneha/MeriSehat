
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  HeartPulse,
  ArrowLeft,
  Users,
  Clock,
  ShieldCheck,
  RefreshCw,
  FileText,
  Pencil,
  Check,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { intakeService } from "../services/intakeService";

const FIELDS = [
  { key: "chief_complaint", label: "Chief Complaint" },
  { key: "duration", label: "Duration" },
  { key: "medications", label: "Medications" },
  { key: "allergies", label: "Allergies" },
  { key: "medical_history", label: "Medical History" },
];

export default function DoctorDashboard() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  async function loadSessions() {
    setLoading(true);
    setError("");

    try {
      const data = await intakeService.getDoctorSessions();

      const records = Array.isArray(data)
        ? data
        : data.sessions;

      if (!Array.isArray(records)) {
        throw new Error("Unexpected response from server.");
      }

      setSessions(records);

      setSelectedId((previous) =>
        records.some((s) => s.session_id === previous)
          ? previous
          : records[0]?.session_id || null
      );
    } catch (err) {
      setError(err.message || "Unable to load patients.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  const selected = sessions.find(
    (session) => session.session_id === selectedId
  );

  const verifiedCount = sessions.filter(
    (session) =>
      session.clinical_summary?.verification_status ===
      "verified"
  ).length;

  const pendingCount = sessions.length - verifiedCount;

  function startEditing(session) {
    const values = {};

    FIELDS.forEach(({ key }) => {
      values[key] = session.clinical_summary?.[key] || "";
    });

    setDraft(values);
    setEditingId(session.session_id);
  }

  function cancelEditing() {
    setDraft({});
    setEditingId(null);
  }

  async function updateSession(sessionId, updates) {
    if (saving) return false;

    setSaving(true);
    setError("");

    try {
      await intakeService.updateDoctorSession(
        sessionId,
        updates
      );

      await loadSessions();

      return true;
    } catch (err) {
      setError(err.message || "Unable to update record.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveChanges() {
    const success = await updateSession(editingId, {
      ...draft,
      verification_status: "pending",
    });

    if (success) {
      cancelEditing();
    }
  }

  async function verifyRecord(sessionId) {
    await updateSession(sessionId, {
      verification_status: "verified",
    });
  }

  function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString("en-IN");
  }

  const stats = [
    {
      label: "Total intakes",
      value: sessions.length,
      Icon: Users,
    },
    {
      label: "Pending review",
      value: pendingCount,
      Icon: Clock,
    },
    {
      label: "Verified records",
      value: verifiedCount,
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-dvh bg-background text-heading">

      {/* Header */}
      <header className="bg-white border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-5 py-5
          flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <HeartPulse
              size={32}
              className="text-primary"
            />

            <div>
              <h1 className="text-xl font-bold text-primary">
                MeriSehat
              </h1>

              <p className="text-xs text-muted">
                Doctor Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2
              text-primary text-sm font-medium"
          >
            <ArrowLeft size={18} />
            Home
          </button>

        </div>
      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-8">

        <div className="flex flex-wrap items-center
          justify-between gap-4 mb-5">

          <div>
            <h2 className="text-3xl font-bold">
              Doctor Dashboard
            </h2>

            <p className="text-muted mt-1">
              Review patient information before consultation.
            </p>
          </div>

          <button
            type="button"
            onClick={loadSessions}
            disabled={loading || saving}
            className="flex items-center gap-2 bg-white
              border border-emerald-100 rounded-xl
              px-4 py-3 text-primary disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* Demo notice */}
        <div className="mb-6 bg-amber-50 border
          border-amber-200 rounded-xl p-3
          text-sm text-amber-900">
          Hackathon prototype — fictional patient data only.
          Patient-reported information requires clinician review.
          This is not a diagnostic system.
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3
          gap-4 mb-6">

          {stats.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border
                border-emerald-100 p-5"
            >
              <div className="flex items-center
                justify-between">

                <p className="text-muted text-sm">
                  {label}
                </p>

                <Icon
                  size={24}
                  className="text-primary"
                />
              </div>

              <p className="text-4xl font-bold
                text-primary mt-3">
                {value}
              </p>
            </div>
          ))}

        </div>

        {error && (
          <div role="alert"
            className="flex items-center gap-3
              bg-red-50 text-red-700 border
              border-red-200 rounded-xl p-4 mb-5">

            <AlertCircle size={22} />
            {error}

          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center
            justify-center py-20 gap-4">

            <LoaderCircle
              size={40}
              className="animate-spin text-primary"
            />

            <p className="text-muted">
              Loading patient records...
            </p>

          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl
            border border-emerald-100 p-12 text-center">

            <FileText
              size={48}
              className="mx-auto text-primary"
            />

            <h3 className="font-semibold text-xl mt-4">
              No completed patient intakes
            </h3>

            <p className="text-muted mt-2">
              Confirm a patient summary to see it here.
            </p>

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3
            gap-5">

            {/* Patient list */}
            <aside className="bg-white border
              border-emerald-100 rounded-2xl p-4">

              <h3 className="text-lg font-semibold mb-4">
                Patient Records
              </h3>

              <div className="space-y-3">

                {sessions.map((session) => {
                  const verified =
                    session.clinical_summary
                      ?.verification_status === "verified";

                  return (
                    <button
                      key={session.session_id}
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        cancelEditing();
                        setSelectedId(session.session_id);
                      }}
                      className={`w-full text-left p-4
                        rounded-xl border transition
                        ${
                          selectedId === session.session_id
                            ? "border-primary bg-primary-light"
                            : "border-emerald-100 bg-white"
                        }`}
                    >
                      <p className="font-semibold">
                        Patient #
                        {session.session_id.slice(0, 8)}
                      </p>

                      <p className="text-sm mt-2 break-words">
                        {session.clinical_summary
                          ?.chief_complaint || "Not recorded"}
                      </p>

                      <p className="text-xs text-muted mt-1">
                        {session.language === "hi"
                          ? "Hindi"
                          : "English"}
                      </p>

                      <span className={`inline-block mt-3
                        rounded-full px-3 py-1 text-xs
                        font-medium
                        ${
                          verified
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}>
                        {verified
                          ? "Verified"
                          : "Pending review"}
                      </span>

                    </button>
                  );
                })}

              </div>
            </aside>

            {/* Selected patient */}
            {selected && (
              <section className="lg:col-span-2 bg-white
                rounded-2xl border border-emerald-100 p-6">

                <div className="flex flex-wrap items-center
                  justify-between gap-3 mb-5">

                  <div>
                    <h3 className="text-2xl font-bold">
                      Clinical Intake Summary
                    </h3>

                    <p className="text-sm text-muted mt-1">
                      Patient #{selected.session_id.slice(0, 8)}
                    </p>

                    <p className="text-xs text-muted mt-1">
                      {formatDate(selected.completed_at)}
                    </p>
                  </div>

                  <span className="bg-primary-light
                    text-primary rounded-full
                    px-3 py-1 text-sm">

                    {selected.clinical_summary
                      ?.verification_status === "verified"
                      ? "Verified"
                      : "Pending review"}

                  </span>
                </div>

                {/* Clinical information */}
                <div className="space-y-4">

                  {FIELDS.map(({ key, label }) => (
                    <div
                      key={key}
                      className="border-b border-emerald-50 pb-4"
                    >
                      <label
                        htmlFor={`field-${key}`}
                        className="text-sm text-muted"
                      >
                        {label}
                      </label>

                      {editingId === selected.session_id ? (
                        <textarea
                          id={`field-${key}`}
                          rows={2}
                          value={draft[key] || ""}
                          disabled={saving}
                          onChange={(e) =>
                            setDraft((previous) => ({
                              ...previous,
                              [key]: e.target.value,
                            }))
                          }
                          className="w-full mt-2 p-3
                            rounded-xl border
                            border-emerald-200"
                        />
                      ) : (
                        <p className="text-lg font-medium
                          mt-1 whitespace-pre-wrap break-words">

                          {selected.clinical_summary?.[key]
                            || "Not recorded"}

                        </p>
                      )}
                    </div>
                  ))}

                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-6">

                  {editingId === selected.session_id ? (
                    <>
                      <button
                        type="button"
                        onClick={saveChanges}
                        disabled={saving}
                        className="flex items-center
                          justify-center gap-2 bg-primary
                          text-white px-5 py-3 rounded-xl
                          disabled:opacity-50"
                      >
                        {saving
                          ? <LoaderCircle className="animate-spin" />
                          : <Check size={20} />}

                        Save changes
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={saving}
                        className="flex items-center gap-2
                          border border-primary text-primary
                          px-5 py-3 rounded-xl"
                      >
                        <X size={20} />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditing(selected)}
                        disabled={saving}
                        className="flex items-center gap-2
                          border border-primary text-primary
                          px-5 py-3 rounded-xl"
                      >
                        <Pencil size={18} />
                        Edit summary
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          verifyRecord(selected.session_id)
                        }
                        disabled={
                          saving ||
                          selected.clinical_summary
                            ?.verification_status === "verified"
                        }
                        className="flex items-center gap-2
                          bg-primary text-white px-5 py-3
                          rounded-xl disabled:opacity-50"
                      >
                        <ShieldCheck size={20} />
                        {selected.clinical_summary
                          ?.verification_status === "verified"
                          ? "Record verified"
                          : "Verify record"}
                      </button>
                    </>
                  )}

                </div>

                {/* Patient-reported information */}
                <div className="mt-8 p-4 rounded-xl
                  bg-primary-light">

                  <h4 className="font-semibold text-primary">
                    Patient-confirmed summary
                  </h4>

                  <p className="text-sm mt-2
                    leading-relaxed whitespace-pre-wrap
                    break-words">

                    {selected.patient_summary
                      || "No summary available."}

                  </p>

                </div>

              </section>
            )}

          </div>
        )}

      </main>
    </div>
  );
}
