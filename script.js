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
// --- SIDESKA DATA ENGINE ---
const SIDESKA_TABLE = "data_sideska";

function temukanWadahDashboard() {
  const nodes = Array.from(document.querySelectorAll("div, section, article, main"));
  const emptyNode = nodes.find((el) =>
    /belum ada data|total data masuk/i.test(el.textContent || "") && (el.textContent || "").length < 800
  );
  if (emptyNode) {
    return emptyNode.closest("section, article, div") || emptyNode;
  }
  const heading = Array.from(document.querySelectorAll("h1, h2, h3, h4")).find((h) =>
    /dashboard/i.test(h.textContent || "")
  );
  return heading ? heading.parentElement : null;
}

async function muatDashboardSideska() {
  const box = temukanWadahDashboard();
  if (!supabaseClient) {
    if (box) {
      box.innerHTML = `<h2>Dashboard</h2><p>Supabase client belum siap.</p>`;
    }
    return;
  }

  const { data, error } = await supabaseClient
    .from(SIDESKA_TABLE)
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Gagal memuat data Dashboard:", error.message);
    if (box) {
      box.innerHTML = `<h2>Dashboard</h2><p>Gagal memuat data: ${error.message}</p>`;
    }
    return;
  }

  if (!box) return;

  if (!data || data.length === 0) {
    box.innerHTML = `<h2>Dashboard</h2><p>Belum ada data. Ajak teman-teman mengisi! 🚀</p>`;
    return;
  }

  const rowsHtml = data
    .map(
      (row) => `
    <tr>
      <td style="padding:6px;border:1px solid #444;">${row.sektor ?? "-"}</td>
      <td style="padding:6px;border:1px solid #444;">${row.kecamatan ?? "-"}</td>
      <td style="padding:6px;border:1px solid #444;">${row.desa ?? "-"}</td>
      <td style="padding:6px;border:1px solid #444;">${row.nilai ?? "-"}</td>
      <td style="padding:6px;border:1px solid #444;">${row.pelapor ?? row.nama_pelapor ?? "-"}</td>
    </tr>`
    )
    .join("");

  box.innerHTML = `
    <h2>Dashboard</h2>
    <p>Total data masuk: <strong>${data.length}</strong></p>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr>
            <th style="padding:6px;border:1px solid #444;text-align:left;">Sektor</th>
            <th style="padding:6px;border:1px solid #444;text-align:left;">Kecamatan</th>
            <th style="padding:6px;border:1px solid #444;text-align:left;">Desa</th>
            <th style="padding:6px;border:1px solid #444;text-align:left;">Nilai</th>
            <th style="padding:6px;border:1px solid #444;text-align:left;">Pelapor</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  muatDashboardSideska();

  if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.onAuthStateChange === "function") {
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (session) {
        muatDashboardSideska();
      }
    });
  }

  const sendBtn = Array.from(document.querySelectorAll("button, input[type=submit]")).find((b) =>
    /kirim data/i.test((b.textContent || b.value || "").trim())
  );
  if (!sendBtn || !supabaseClient) return;

  sendBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const selects = Array.from(document.querySelectorAll("select"));
    const inputs = Array.from(
      document.querySelectorAll("input[type=text], input[type=number], input:not([type])")
    ).filter(
      (i) =>
        !["email", "password"].includes((i.id || "").toLowerCase()) &&
        !["email", "password"].includes((i.type || "").toLowerCase())
    );

    const sektor = selects[0]?.value?.trim() || "";
    const kecamatan = selects[1]?.value?.trim() || "";
    const desa = inputs[0]?.value?.trim() || "";
    const nilaiRaw = inputs[1]?.value?.trim() || "";
    const pelapor = inputs[2]?.value?.trim() || "";

    if (!desa || !nilaiRaw) {
      alert("Lengkapi minimal Desa dan Nilai terlebih dahulu.");
      return;
    }

    const nilai = Number(nilaiRaw);
    const payload = {
      sektor,
      kecamatan,
      desa,
      nilai: Number.isNaN(nilai) ? nilaiRaw : nilai,
      pelapor,
    };

    const { error } = await supabaseClient.from(SIDESKA_TABLE).insert([payload]);
    if (error) {
      alert("Gagal Kirim Data: " + error.message);
      return;
    }

    alert("Data berhasil dikirim!");
    if (inputs[0]) inputs[0].value = "";
    if (inputs[1]) inputs[1].value = "";
    if (inputs[2]) inputs[2].value = "";
    await muatDashboardSideska();
  });
});
