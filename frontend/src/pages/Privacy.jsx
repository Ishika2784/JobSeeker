export default function Privacy() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white px-8 py-16">
      <div className="max-w-4xl mx-auto bg-neutral-900/70 border border-white/10 rounded-2xl p-10 shadow-xl backdrop-blur">
        <h1 className="text-4xl font-extrabold text-blue-400">
          Privacy Policy
        </h1>

        <p className="mt-6 text-gray-300 leading-relaxed">
          At <span className="font-semibold">JobSeeker</span>, your privacy is
          our priority. We ensure your personal data remains secure and is never
          sold to third parties.
        </p>

        <h2 className="mt-8 text-2xl font-bold">Information We Collect</h2>
        <p className="mt-3 text-gray-400">
          We collect basic details such as your email, resume, job preferences,
          and application history to improve your experience.
        </p>

        <h2 className="mt-8 text-2xl font-bold">How We Use Your Data</h2>
        <p className="mt-3 text-gray-400">
          Data is used only to recommend jobs, connect you with recruiters, and
          improve platform features.
        </p>
      </div>
    </div>
  );
}
