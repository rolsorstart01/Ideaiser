// js/services/account.js
// Account settings: open/close the modal, download my data, delete my account.
import { auth, db, doc, getDoc } from './auth.js';
import { deleteDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { deleteUser } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const LOCAL_KEYS = ['ideaiser_pro', 'ideaiser_count'];

export async function exportMyData() {
    const user = auth.currentUser;
    const data = { exportedAt: new Date().toISOString(), localBrowserData: {} };
    LOCAL_KEYS.forEach(k => { data.localBrowserData[k] = localStorage.getItem(k); });
    if (user) {
        data.account = { uid: user.uid, email: user.email, displayName: user.displayName || null };
        const snap = await getDoc(doc(db, "users", user.uid));
        data.profile = snap.exists() ? snap.data() : null;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ideaiser-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export async function deleteMyAccount() {
    const user = auth.currentUser;
    if (!user) {
        LOCAL_KEYS.forEach(k => localStorage.removeItem(k));
        alert("Local data on this device has been cleared.");
        return;
    }
    const typed = prompt('This permanently deletes your Ideaiser account and profile. Type DELETE to confirm.');
    if (typed !== 'DELETE') return;
    try {
        await deleteDoc(doc(db, "users", user.uid));
        await deleteUser(user);
        LOCAL_KEYS.forEach(k => localStorage.removeItem(k));
        alert("Your account has been deleted.");
        location.reload();
    } catch (err) {
        if (err && err.code === 'auth/requires-recent-login') {
            alert("For your security, please log out, log in again and then repeat the deletion.");
        } else {
            alert("Deletion failed: " + err.message);
        }
    }
}

export function initAccountSettings() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;
    const open = (e) => {
        if (e) e.preventDefault();
        const user = auth.currentUser;
        const email = document.getElementById('settingsEmail');
        if (email) email.innerText = user ? user.email : 'Not signed in';
        modal.classList.remove('hidden');
    };
    ['settingsBtn', 'footerSettingsLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', open);
    });
    const close = document.getElementById('closeSettings');
    if (close) close.addEventListener('click', () => modal.classList.add('hidden'));

    const exportBtn = document.getElementById('exportDataBtn');
    if (exportBtn) exportBtn.addEventListener('click', () => exportMyData().catch(e => alert("Export failed: " + e.message)));
    const deleteBtn = document.getElementById('deleteAccountBtn');
    if (deleteBtn) deleteBtn.addEventListener('click', deleteMyAccount);
}
