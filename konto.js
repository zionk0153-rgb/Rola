(() => {
  const box = document.getElementById("konto");
  if (typeof supabase === "undefined" || SUPABASE_URL.startsWith("DEINE") || SUPABASE_KEY.startsWith("DEIN")) {
    box.innerHTML = "<p>Die Anmeldung ist noch nicht eingerichtet. Trage in <strong>config.js</strong> deine Supabase-Daten ein.</p>";
    return;
  }
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const zurueck = location.origin + location.pathname;
  const meld = (t, ok) => { const m = document.getElementById("kmeldung"); m.textContent = t; m.className = ok ? "" : "fehler"; };

  const ansicht = modus => {
    const reg = modus === "reg", vergessen = modus === "vergessen";
    box.innerHTML = `<div class="tabs"><button type="button" data-m="login" class="${modus === "login" ? "an" : ""}">Anmelden</button><button type="button" data-m="reg" class="${reg ? "an" : ""}">Registrieren</button></div>
<form class="kontoform" id="kf">
  <label for="mail">E-Mail</label>
  <input id="mail" type="email" autocomplete="email" required>
  ${vergessen ? "" : `<label for="pw">Passwort</label><input id="pw" type="password" minlength="8" autocomplete="${reg ? "new-password" : "current-password"}" required>`}
  <button class="knopf" type="submit">${reg ? "Konto erstellen" : vergessen ? "Link senden" : "Anmelden"}</button>
  ${modus === "login" ? '<button type="button" class="link" data-m="vergessen">Passwort vergessen?</button>' : ""}
</form>
<p id="kmeldung" role="status"></p>`;
    box.querySelectorAll("[data-m]").forEach(b => b.onclick = () => ansicht(b.dataset.m));
    document.getElementById("kf").onsubmit = async e => {
      e.preventDefault();
      const email = document.getElementById("mail").value;
      const pwEl = document.getElementById("pw");
      const password = pwEl ? pwEl.value : "";
      let r;
      if (reg) r = await db.auth.signUp({ email, password, options: { emailRedirectTo: zurueck } });
      else if (vergessen) r = await db.auth.resetPasswordForEmail(email, { redirectTo: zurueck });
      else r = await db.auth.signInWithPassword({ email, password });
      if (r.error) return meld(reg ? "Registrierung nicht möglich: " + r.error.message : vergessen ? "Das hat nicht geklappt. Versuche es später noch einmal." : "E-Mail oder Passwort stimmt nicht, oder die E-Mail ist noch nicht bestätigt.", false);
      if (reg) meld("Fast geschafft: Bestätige deine E-Mail über den Link, den wir dir geschickt haben.", true);
      if (vergessen) meld("Falls die Adresse bei uns registriert ist, haben wir dir einen Link geschickt.", true);
    };
  };

  const konto = user => {
    box.innerHTML = '<p>Angemeldet als <strong id="wer"></strong></p><p><button type="button" class="knopf" id="aus">Abmelden</button></p>';
    document.getElementById("wer").textContent = user.email;
    document.getElementById("aus").onclick = () => db.auth.signOut();
  };

  const neuesPasswort = () => {
    box.innerHTML = `<form class="kontoform" id="kf"><label for="pw">Neues Passwort</label><input id="pw" type="password" minlength="8" autocomplete="new-password" required><button class="knopf" type="submit">Passwort speichern</button></form><p id="kmeldung" role="status"></p>`;
    document.getElementById("kf").onsubmit = async e => {
      e.preventDefault();
      const r = await db.auth.updateUser({ password: document.getElementById("pw").value });
      if (r.error) meld("Das Passwort konnte nicht geändert werden: " + r.error.message, false);
    };
  };

  db.auth.onAuthStateChange((ereignis, session) => {
    if (ereignis === "PASSWORD_RECOVERY") neuesPasswort();
    else if (session) konto(session.user);
    else ansicht("login");
  });
})();
