export default function Terms() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white px-8 py-16">
      <div className="max-w-4xl mx-auto bg-neutral-900/70 border border-white/10 rounded-2xl p-10 shadow-xl backdrop-blur">
        <h1 className="text-4xl font-extrabold text-purple-400">
          Terms & Conditions
        </h1>

        <p className="mt-6 text-gray-300 leading-relaxed">
          By accessing and using JobSeeker, you agree to comply with our rules
          and policies.
        </p>

        <h2 className="mt-8 text-2xl font-bold">Platform Rules</h2>
        <p className="mt-3 text-gray-400">
          Users must provide accurate information and avoid fraudulent activity.
        </p>

        <h2 className="mt-8 text-2xl font-bold">Account Responsibility</h2>
        <p className="mt-3 text-gray-400">
          You are responsible for maintaining the confidentiality of your login
          credentials.
        </p>
      </div>
    </div>
  );
}
