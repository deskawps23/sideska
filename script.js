const SUPABASE_URL = "https://czwatkliqgjzzyffmwsd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZudJCe4wev2Em49w1Hdr4w_xchRPlgY";

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#login-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const emailInput = document.querySelector("#email");
      const passwordInput = document.querySelector("#password");

      if (!emailInput || !passwordInput) return;

      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();

      if (!supabaseClient) {
        alert("Gagal Masuk: SDK Supabase belum dimuat.");
        return;
      }

      const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert("Gagal Masuk: " + error.message);
        return;
      }

      alert("Login Berhasil!");
      window.location.reload();
    });
  }
});
