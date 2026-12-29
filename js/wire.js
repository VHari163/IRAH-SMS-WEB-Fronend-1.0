// Full backend wiring for all Reference frontend screens (Web & Mobile)
(() => {
  const path = location.pathname;
  const isMobile = path.includes('_mobile_') || path.includes('students-management_Mobile') || location.port === '5501';
  const { esc, pct, semLabel, initials, request, loadProtectedPhoto, toast, withButtonLoading } = window.SM || {};
  if (!document.querySelector('link[rel~="icon"]')) {
    const fav = document.createElement('link');
    fav.rel = 'icon';
    fav.type = 'image/png';
    fav.href = '../favicon.png';
    document.head.appendChild(fav);
  }

  const ROUTE_MAP = {
    'faculty-dashboard/FacultyDashboard.html': 'faculty_dashboard/code.html',
    'student-management/StudentManagement.html': 'student_management/code.html',
    'bulk-student-upload/BulkStudentUpload.html': 'bulk_student_upload/code.html',
    'attendance-management/AttendanceManagement.html': 'attendance_management/code.html',
    'marks-management/MarksManagement.html': 'marks_management/code.html',
    'academic-years-subjects/AcademicYearsSubjects.html': 'academic_years_subjects/code.html',
    'reports-analytics/ReportsAnalytics.html': 'reports_analytics/code.html',
    'faculty-settings/FacultySettings.html': 'faculty_settings/code.html',
    'student-dashboard/StudentDashboard.html': 'student_dashboard/code.html',
    'student-attendance/MyAttendance.html': 'my_attendance/code.html',
    'student-marks/MyMarks.html': 'my_marks/code.html',
    'student-profile/MyProfile.html': 'my_profile/code.html',
    'student-notifications/StudentNotifications.html': 'notifications/code.html',
    'unified-web-login/UnifiedWebLogin.html': 'unified_web_login/code.html',
    'faculty-mobile-dashboard/FacultyMobileDashboard.html': 'faculty_mobile_dashboard/code.html',
    'faculty-mobile-students/FacultyMobileStudents.html': 'faculty_mobile_students/code.html',
    'faculty-mobile-attendance/FacultyMobileAttendance.html': 'faculty_mobile_attendance/code.html',
    'faculty-mobile-marks/FacultyMobileMarks.html': 'faculty_mobile_marks/code.html',
    'faculty-mobile-settings/FacultyMobileSettings.html': 'faculty_mobile_settings/code.html',
    'student-mobile-dashboard/StudentMobileDashboard.html': 'student_mobile_dashboard/code.html',
    'student-mobile-attendance/StudentMobileAttendance.html': 'student_mobile_attendance/code.html',
    'student-mobile-marks/StudentMobileMarks.html': 'student_mobile_marks/code.html',
    'student-mobile-notifications/StudentMobileNotifications.html': 'student_mobile_notifications/code.html',
    'student-mobile-profile/StudentMobileProfile.html': 'student_mobile_profile/code.html',
    'unified-mobile-login/UnifiedMobileLogin.html': 'unified_mobile_login/code.html'
  };

  const loginUrl = isMobile ? '../unified_mobile_login/code.html' : '../unified_web_login/code.html';
  const facDashUrl = isMobile ? '../faculty_mobile_dashboard/code.html' : '../faculty_dashboard/code.html';
  const stuDashUrl = isMobile ? '../student_mobile_dashboard/code.html' : '../student_dashboard/code.html';

  if (window.SM) window.SM.logout = () => { window.SM.clearSession(); location.href = loginUrl; };

  // Fix Stitch viewport ratios & lock Web shell (fixed sidebar + header, scrollable content only)
  document.querySelectorAll('[data-stitch-vh]').forEach((el) => {
    const [fromCls, toCls] = (el.getAttribute('data-stitch-vh') || '').split('===');
    if (fromCls && toCls) { el.classList.remove(fromCls); el.classList.add(toCls); }
  });
  if (!isMobile && !path.includes('login') && !path.includes('opening_animation')) {
    const shell = document.querySelector('body > div.flex');
    const asideEl = shell?.querySelector('aside');
    const mainCol = asideEl?.nextElementSibling;
    if (shell && asideEl && mainCol) {
      document.body.style.overflow = 'hidden';
      shell.style.height = '100vh';
      shell.style.overflow = 'hidden';
      asideEl.style.height = '100vh';
      asideEl.style.overflowY = 'auto';
      mainCol.style.height = '100vh';
      mainCol.style.overflowY = 'auto';
      mainCol.style.overflowX = 'hidden';
      const topBar = mainCol.querySelector('header');
      if (topBar) { topBar.style.minHeight = '80px'; topBar.style.height = '80px'; }
    }
  }

  document.querySelectorAll('a[href]').forEach((a) => {
    const raw = a.getAttribute('href') || '';
    if (raw.includes('#progression')) {
      a.setAttribute('href', '../academic_progression/code.html');
      return;
    }
    const clean = raw.replace(/^\.\.\//, '').split('#')[0];
    if (ROUTE_MAP[clean]) {
      const hash = raw.includes('#') ? '#' + raw.split('#')[1] : '';
      a.setAttribute('href', '../' + ROUTE_MAP[clean] + hash);
    }
  });

  // Ensure sidebar active highlight always matches current page folder
  document.querySelectorAll('aside nav a[href]').forEach((a) => {
    const folder = (a.getAttribute('href') || '').split('/').slice(-2, -1)[0];
    if (!folder) return;
    const isCurrent = path.includes('/' + folder + '/');
    a.className = isCurrent
      ? 'flex items-center gap-3 px-3 py-2.5 rounded-lg bg-sidebar-active text-on-sidebar'
      : 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-muted hover:text-on-sidebar hover:bg-sidebar-hover transition-colors';
    if (isCurrent) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  document.querySelectorAll('img[alt*="IRAH"], img[alt*="logo" i]').forEach((img) => {
    const target = img.closest('header, aside, div.flex.items-center') || img;
    if (!target.closest('a')) {
      target.style.cursor = 'pointer';
      target.title = 'Go to Dashboard';
      target.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        const u = window.SM?.getUser(), t = window.SM?.getToken();
        location.href = (t && u) ? (u.role === 'STUDENT' ? stuDashUrl : facDashUrl) : loginUrl;
      });
    }
  });

  if (path.includes('opening_animation')) {
    document.body.style.height = '100vh';
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const u = window.SM?.getUser(), t = window.SM?.getToken();
      location.replace((t && u) ? (u.role === 'STUDENT' ? stuDashUrl : facDashUrl) : loginUrl);
    }, 1350);
    return;
  }

  if (path.includes('unified_web_login') || path.includes('unified_mobile_login')) {
    document.body.style.height = '100vh';
    document.body.style.overflow = 'hidden';
    const form = document.querySelector('form');
    if (!form) return;
    const emailInp = form.querySelector('input[type="email"], input[type="text"]');
    const pwInp = form.querySelector('input[type="password"]');
    const rememberLabel = form.querySelector('input[type="checkbox"]')?.closest('label');
    if (rememberLabel) rememberLabel.remove();
    if (emailInp) { emailInp.type = 'text'; emailInp.required = true; }
    if (pwInp) pwInp.required = true;

    const signLink = form.querySelector('a[href]');
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = signLink ? signLink.className : 'w-full py-2.5 px-4 rounded bg-primary text-on-primary';
    submitBtn.innerHTML = signLink ? signLink.innerHTML : '<span>Sign In</span>';
    if (signLink) signLink.replaceWith(submitBtn);

    const errBox = document.createElement('div');
    errBox.hidden = true;
    errBox.className = 'p-3 rounded bg-danger-surface text-on-danger-surface font-body text-body-sm';
    submitBtn.before(errBox);

    form.onsubmit = async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      await withButtonLoading(submitBtn, async () => {
        try {
          const data = await request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userId: (emailInp?.value || '').trim(), password: pwInp?.value || '' })
          });
          window.SM.setSession(data.token, data.user, false);
          location.href = data.user.role === 'STUDENT' ? stuDashUrl : facDashUrl;
        } catch (err) {
          errBox.textContent = err.message || 'Invalid email/roll number or password.';
          errBox.hidden = false;
        }
      }, 'Signing in...');
    };
    return;
  }

  const user = window.SM?.getUser(), token = window.SM?.getToken();
  if (!token || !user) { location.replace(loginUrl); return; }

  const YEARS = ['Second Year', 'Third Year', 'Final Year'];
  const SEMS = { 'Second Year': [3, 4], 'Third Year': [5, 6], 'Final Year': [7, 8] };
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const syncSemSelect = (yearVal, semSel, includeAll = false) => {
    if (!semSel) return;
    const ny = normYear(yearVal);
    const list = SEMS[ny] || [3, 4, 5, 6, 7, 8];
    semSel.innerHTML = (includeAll ? '<option value="all">All Semesters</option>' : '') +
      list.map(n => `<option value="${n}">Semester ${n}</option>`).join('');
    semSel.value = (ny !== 'All Years') ? String(list[0]) : (includeAll ? 'all' : String(list[0]));
  };
  const normYear = (v) => (v === '2' || v === 'second' || v === 'Second Year') ? 'Second Year' : (v === '3' || v === 'third' || v === 'Third Year') ? 'Third Year' : (v === '4' || v === 'final' || v === 'Final Year') ? 'Final Year' : 'All Years';
  const downloadBlob = (blob, name) => { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
  const csvCell = (c) => { let s = String(c ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const downloadCsv = (rows, name) => downloadBlob(new Blob([rows.map(r => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }), name);
  const DATA_PAGES = [
    'faculty_dashboard', 'faculty_mobile_dashboard',
    'student_management', 'faculty_mobile_students',
    'academic_years_subjects', 'academic_progression',
    'attendance_management', 'faculty_mobile_attendance',
    'marks_management', 'faculty_mobile_marks',
    'reports_analytics',
    'student_dashboard', 'student_mobile_dashboard',
    'my_attendance', 'student_mobile_attendance',
    'my_marks', 'student_mobile_marks',
    'my_profile', 'student_mobile_profile'
  ];

  const showPageSkeleton = () => {
    const main = document.querySelector('main');
    if (!main || document.getElementById('sm-page-skeleton')) return;
    [...main.children].forEach((ch) => {
      if (ch.id !== 'sm-page-skeleton') ch.dataset.smPreSkelDisplay = ch.style.display || '';
      if (ch.id !== 'sm-page-skeleton') ch.style.display = 'none';
    });
    const skel = document.createElement('div');
    skel.id = 'sm-page-skeleton';
    skel.className = 'flex flex-col gap-gutter-lg w-full';
    skel.setAttribute('aria-busy', 'true');
    skel.innerHTML = `
      <div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3">
        <div class="sm-skel-pulse h-6 w-56"></div>
        <div class="sm-skel-pulse h-4 w-80"></div>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        ${Array(4).fill('<div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3"><div class="sm-skel-pulse h-4 w-24"></div><div class="sm-skel-pulse h-7 w-20"></div></div>').join('')}
      </div>
      <div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3">
        <div class="sm-skel-pulse h-5 w-44"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
      </div>`;
    main.prepend(skel);
  };

  const hidePageSkeleton = () => {
    const skel = document.getElementById('sm-page-skeleton');
    const main = document.querySelector('main');
    if (skel) skel.remove();
    if (main) {
      [...main.children].forEach((ch) => {
        if ('smPreSkelDisplay' in ch.dataset) {
          ch.style.display = ch.dataset.smPreSkelDisplay;
          delete ch.dataset.smPreSkelDisplay;
        }
      });
    }
  };

  if (DATA_PAGES.some((p) => path.includes(p))) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showPageSkeleton);
    else showPageSkeleton();
    setTimeout(hidePageSkeleton, 4000);
  }

  const openModal = (title, bodyHtml) => {
    let root = document.getElementById('sm-dyn-modal');
    if (!root) { root = document.createElement('div'); root.id = 'sm-dyn-modal'; document.body.appendChild(root); }
    root.innerHTML = `<div class="fixed inset-0 z-50 bg-sidebar/60 flex items-center justify-center p-4"><div class="bg-surface border border-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl p-6 flex flex-col gap-4"><div class="flex items-center justify-between border-b border-border pb-3"><h2 class="font-headline text-title-md text-on-surface">${esc(title)}</h2><button type="button" id="sm-m-close" class="p-1 rounded hover:bg-surface-subtle"><i data-lucide="x" class="w-5 h-5"></i></button></div>${bodyHtml}</div></div>`;
    window.lucide?.createIcons();
    document.getElementById('sm-m-close').onclick = () => { root.innerHTML = ''; };
    return root;
  };
  const detachClone = (el) => { if (!el || !el.parentNode) return el; const c = el.cloneNode(true); el.parentNode.replaceChild(c, el); return c; };

  const run = () => {
    window.lucide?.createIcons();
    document.querySelectorAll('header button[aria-label="Profile menu"], header button[aria-label*="Notification" i]').forEach(b => b.remove());

    const collapseBtn = document.querySelector('button[aria-label="Collapse sidebar"]');
    const aside = document.querySelector('aside');
    if (collapseBtn && aside) collapseBtn.onclick = () => aside.classList.toggle('hidden');

    document.querySelectorAll('button, a').forEach((el) => {
      const txt = (el.textContent || '').trim().toLowerCase();
      if (txt === 'logout' || txt === 'sign out' || el.getAttribute('aria-label') === 'Logout') {
        el.onclick = (e) => { e.preventDefault(); window.SM.logout(); };
      }
    });

    // Update top bar date to user's local date (Month Day, Year)
    const localDateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    document.querySelectorAll('.sm-local-date').forEach((el) => { el.textContent = localDateStr; });
    document.querySelectorAll('header span').forEach((el) => {
      if (/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}$/.test(el.textContent.trim())) {
        el.textContent = localDateStr;
      }
    });

    // Real-time Notifications (auto-polling every 15s + Clear button)
    const clearedKey = `sm_cleared_notifs_${user.userId || user.role}`;
    const getCleared = () => { try { return JSON.parse(localStorage.getItem(clearedKey) || '[]'); } catch { return []; } };
    const setCleared = (ids) => localStorage.setItem(clearedKey, JSON.stringify(ids));
    let liveNotifs = [];

    const fetchLiveNotifs = async () => {
      let items = [];
      try {
        if (user.role === 'STUDENT') {
          const [att, mks] = await Promise.all([request('/api/student/attendance'), request('/api/student/marks')]);
          if (att.length) {
            const latest = att[att.length - 1];
            const p = Number(latest.percentage || 0);
            items.push({ id: `stu_att_${latest.year}_${latest.month}_${p}`, title: p >= 75 ? `Attendance Eligible (${p}%)` : `Attendance Below 75% (${p}%)`, desc: `${latest.monthName || 'Latest'} record`, tone: p >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface' });
          }
          if (mks.length) items.push({ id: `stu_mks_${mks.length}`, title: 'Marks Published', desc: `${mks.length} subject record(s) available`, tone: 'bg-primary-surface text-on-primary-surface' });
        } else {
          const dash = await request('/api/faculty/dashboard');
          const risk = dash.atRiskCount ?? 0;
          if (risk > 0) items.push({ id: `fac_risk_${risk}`, title: `${risk} Student(s) Below 75%`, desc: 'Review attendance shortage in Reports', tone: 'bg-danger-surface text-on-danger-surface' });
          items.push({ id: `fac_tot_${dash.totalStudents ?? 0}_${dash.averageAttendance ?? 0}`, title: `Total Enrolled: ${dash.totalStudents ?? 0}`, desc: `Avg Attendance: ${dash.averageAttendance ?? 0}%`, tone: 'bg-primary-surface text-on-primary-surface' });
        }
      } catch {}
      const cleared = new Set(getCleared());
      liveNotifs = items.filter(it => !cleared.has(it.id));
      document.querySelectorAll('button[aria-label*="Notification" i] span').forEach((badge) => {
        badge.textContent = String(liveNotifs.length);
        badge.hidden = liveNotifs.length === 0;
      });
      const listEl = document.getElementById('sm-notif-list');
      if (listEl) {
        listEl.innerHTML = liveNotifs.length
          ? liveNotifs.map(it => `<div class="p-2.5 rounded-lg ${it.tone}"><p class="font-title text-title-sm">${esc(it.title)}</p><p class="text-body-sm">${esc(it.desc)}</p></div>`).join('')
          : '<p class="text-on-surface-variant">No new notifications.</p>';
      }
    };
    fetchLiveNotifs();
    setInterval(fetchLiveNotifs, 15000);

    document.querySelectorAll('button[aria-label*="Notification" i]').forEach((b) => {
      const nb = detachClone(b);
      nb.onclick = async (e) => {
        e.stopPropagation();
        let pop = document.getElementById('sm-notif-popover');
        if (pop) { pop.remove(); return; }
        const rect = nb.getBoundingClientRect();
        pop = document.createElement('div');
        pop.id = 'sm-notif-popover';
        pop.style.cssText = `position:fixed;top:${Math.round(rect.bottom + 8)}px;right:${Math.max(12, Math.round(window.innerWidth - rect.right))}px;z-index:60;width:min(340px,calc(100vw - 24px))`;
        pop.className = 'bg-surface border border-border rounded-xl shadow-xl p-4 flex flex-col gap-3';
        pop.innerHTML = `<div class="flex items-center justify-between border-b border-border pb-2"><span class="font-title text-title-sm text-on-surface">Notifications</span><div class="flex items-center gap-3"><button type="button" id="sm-notif-clear" class="text-label-sm text-primary hover:underline">Clear</button><button type="button" id="sm-notif-close" class="text-label-sm text-on-surface-variant hover:text-on-surface">Close</button></div></div><div id="sm-notif-list" class="space-y-2 text-body-sm text-on-surface-variant">Loading alerts…</div>`;
        document.body.appendChild(pop);
        document.getElementById('sm-notif-close').onclick = () => pop.remove();
        document.getElementById('sm-notif-clear').onclick = () => {
          const merged = [...new Set([...getCleared(), ...liveNotifs.map(x => x.id)])];
          setCleared(merged);
          liveNotifs = [];
          document.querySelectorAll('button[aria-label*="Notification" i] span').forEach((badge) => { badge.textContent = '0'; badge.hidden = true; });
          const listEl = document.getElementById('sm-notif-list');
          if (listEl) listEl.innerHTML = '<p class="text-on-surface-variant">All notifications cleared.</p>';
        };
        const closeOutside = (ev) => { if (!pop.contains(ev.target) && ev.target !== nb) { pop.remove(); document.removeEventListener('click', closeOutside); } };
        setTimeout(() => document.addEventListener('click', closeOutside), 0);
        await fetchLiveNotifs();
      };
    });

    document.querySelectorAll('form').forEach((form) => {
      const pws = form.querySelectorAll('input[type="password"]');
      if (pws.length >= 3) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          await withButtonLoading(form.querySelector('button[type="submit"]'), async () => {
            try {
              await request('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: pws[0].value, newPassword: pws[1].value, confirmPassword: pws[2].value }) });
              toast('Password updated successfully.'); form.reset();
            } catch (err) { toast(err.message || 'Could not update password.', true); }
          }, 'Saving...');
        };
      }
    });

    // ==================== FACULTY DASHBOARD ====================
    if (path.includes('faculty_dashboard') || path.includes('faculty_mobile_dashboard')) {
      (async () => {
        try {
          const [dash, students] = await Promise.all([request('/api/faculty/dashboard'), request('/api/faculty/students')]);
          const byY = dash.studentsByYear || {};
          const setCard = (label, val) => {
            document.querySelectorAll('h2, span, p').forEach((el) => {
              if (el.textContent.trim() === label) {
                const card = el.closest('article, div.bg-surface');
                const num = card?.querySelector('p.text-headline-lg, p.text-headline-md-mobile, span.text-headline-md-mobile');
                if (num) num.textContent = val;
              }
            });
          };
          setCard('Total Students', dash.totalStudents ?? students.length);
          setCard('Second Year Students', byY['Second Year'] ?? students.filter(s => s.academicYear === 'Second Year').length);
          setCard('Third Year Students', byY['Third Year'] ?? students.filter(s => s.academicYear === 'Third Year').length);
          setCard('Final Year Students', byY['Final Year'] ?? students.filter(s => s.academicYear === 'Final Year').length);
          setCard('Avg Attendance', (dash.averageAttendance ?? 0) + '%');
          setCard('At-Risk (<75%)', dash.atRiskCount ?? 0);
          setCard('Active Subjects', dash.activeSubjects ?? 0);

          const avgFor = (yr) => {
            const list = students.filter(s => s.academicYear === yr);
            return list.length ? (list.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / list.length).toFixed(1) : '0.0';
          };
          [['second', 'Second Year'], ['third', 'Third Year'], ['final', 'Final Year']].forEach(([key, yrName]) => {
            const row = document.querySelector(`[data-year-row="${key}"]`);
            if (!row) return;
            const v = avgFor(yrName);
            const lbl = row.querySelector('span.tabular-nums'); if (lbl) lbl.textContent = v + '%';
            const bar = row.querySelector('div.rounded-full > div'); if (bar) bar.style.width = v + '%';
          });

          const updateOverview = (yrKey = 'all') => {
            const list = yrKey === 'all' ? students : students.filter(s => s.academicYear === normYear(yrKey));
            const withAtt = list.filter(s => Number(s.overallAttendancePercentage || 0) > 0);
            const avg = withAtt.length ? (withAtt.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / withAtt.length).toFixed(1) : '0.0';
            const elig = withAtt.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
            const risk = withAtt.length - elig;
            const badge = document.getElementById('overview-avg-badge'); if (badge) badge.textContent = `${avg}% Avg`;
            const ec = document.getElementById('overview-eligible-count'); if (ec) ec.textContent = elig;
            const ep = document.getElementById('overview-eligible-pct'); if (ep) ep.textContent = withAtt.length ? `${((elig / withAtt.length) * 100).toFixed(1)}% of students` : 'No attendance uploaded yet';
            const rc = document.getElementById('overview-risk-count'); if (rc) rc.textContent = risk;
            const rp = document.getElementById('overview-risk-pct'); if (rp) rp.textContent = withAtt.length ? `${((risk / withAtt.length) * 100).toFixed(1)}% of students` : 'No attendance uploaded yet';
          };
          updateOverview('all');

          document.querySelectorAll('.year-filter-btn').forEach((b) => {
            const nb = detachClone(b);
            nb.onclick = () => {
              document.querySelectorAll('.year-filter-btn').forEach(x => { x.classList.remove('bg-surface', 'text-primary', 'shadow-sm'); x.setAttribute('aria-pressed', 'false'); });
              nb.classList.add('bg-surface', 'text-primary', 'shadow-sm'); nb.setAttribute('aria-pressed', 'true');
              updateOverview(nb.dataset.yearFilter || 'all');
            };
          });

          // Monthly Attendance Trend from live DB
          const loadTrend = async (yrKey = 'all') => {
            try {
              const yrParam = yrKey === 'all' ? 'All Years' : normYear(yrKey);
              const trend = await request(`/api/faculty/attendance/trend?academicYear=${encodeURIComponent(yrParam)}`);
              const vals = document.querySelectorAll('.trend-val');
              const bars = document.querySelectorAll('.trend-bar');
              const lblRow = document.querySelector('.trend-bar')?.closest('.relative')?.querySelector('.grid.text-center');
              const lbls = lblRow ? lblRow.querySelectorAll('span') : [];
              for (let i = 0; i < bars.length; i++) {
                const pt = trend[i];
                const v = pt ? Number(pt.averagePercentage || 0) : 0;
                if (vals[i]) vals[i].textContent = v.toFixed(1) + '%';
                if (bars[i]) {
                  bars[i].style.height = Math.max(4, v) + '%';
                  bars[i].className = `trend-bar w-12 rounded-t transition-all duration-300 ${v >= 75 ? 'bg-success' : 'bg-primary'}`;
                }
                if (lbls[i]) lbls[i].textContent = pt ? pt.monthName : '—';
              }
            } catch {}
          };
          await loadTrend('all');
          document.querySelectorAll('.trend-filter-btn').forEach((b) => {
            const nb = detachClone(b);
            nb.onclick = () => {
              document.querySelectorAll('.trend-filter-btn').forEach(x => { x.classList.remove('bg-surface', 'text-primary', 'shadow-sm'); x.setAttribute('aria-pressed', 'false'); });
              nb.classList.add('bg-surface', 'text-primary', 'shadow-sm'); nb.setAttribute('aria-pressed', 'true');
              loadTrend(nb.dataset.trendFilter || 'all');
            };
          });

          const qaMap = {
            '#add-student': '../student_management/code.html?action=add',
            '#bulk-upload': '../bulk_student_upload/code.html',
            '#upload-attendance': '../attendance_management/code.html?action=upload',
            '#upload-marks': '../marks_management/code.html?action=upload',
            '#manage-subjects': '../academic_years_subjects/code.html',
            '#generate-reports': '../reports_analytics/code.html'
          };
          document.querySelectorAll('a[href^="#"]').forEach((a) => { if (qaMap[a.getAttribute('href')]) a.setAttribute('href', qaMap[a.getAttribute('href')]); });
        } catch (err) { toast(err.message || 'Dashboard load failed', true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== STUDENT MANAGEMENT ====================
    if (path.includes('student_management') || path.includes('faculty_mobile_students')) {
      (async () => {
        let students = [];
        const tbody = document.getElementById('student-table-body');
        const searchInp = detachClone(document.querySelector('input[type="search"], input[placeholder*="Search" i]'));
        const selects = document.querySelectorAll('select');
        const yearSel = detachClone(selects[0]);
        const semSel = detachClone(selects[1]);
        const countLbl = document.getElementById('student-count-label');

        const openEditModal = (s = {}) => {
          const isEdit = Boolean(s.rollNumber);
          const initY = s.academicYear || 'Second Year';
          const modal = openModal(isEdit ? `Edit Student — ${s.rollNumber}` : 'Add New Student', `
            ${isEdit ? `<div class="flex items-center gap-3 p-3 rounded-lg bg-surface-subtle border border-border"><div id="dynStuPhoto" class="w-12 h-12 rounded-full bg-primary-surface text-on-primary-surface flex items-center justify-center font-title text-title-sm overflow-hidden">${initials(s.fullName)}</div><div class="flex-1"><p class="font-title text-title-sm">${esc(s.fullName)}</p><p class="text-body-sm text-on-surface-variant">${esc(s.rollNumber)}</p></div><input id="dynStuPhotoInp" type="file" accept="image/*" hidden><button type="button" id="dynStuPhotoBtn" class="px-3 py-1.5 rounded border border-border bg-surface text-label-sm">Upload Photo</button></div>` : ''}
            <form id="dynStuForm" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="flex flex-col gap-1"><span class="text-label-sm">Roll Number</span><input name="rollNumber" required value="${esc(s.rollNumber || '')}" ${isEdit ? 'readonly' : ''} class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Admission Number</span><input name="admissionNumber" required value="${esc(s.admissionNumber || s.rollNumber || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1 sm:col-span-2"><span class="text-label-sm">Student Name</span><input name="fullName" required value="${esc(s.fullName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Email</span><input name="email" type="email" value="${esc(s.email || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mobile</span><input name="mobile" value="${esc(s.mobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Date of Birth</span><input name="dateOfBirth" placeholder="e.g. 14 Aug 2005" value="${esc(s.dateOfBirth || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Blood Group</span><input name="bloodGroup" placeholder="e.g. O+" value="${esc(s.bloodGroup || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Father Name</span><input name="fatherName" value="${esc(s.fatherName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Father Mobile</span><input name="fatherMobile" value="${esc(s.fatherMobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mother Name</span><input name="motherName" value="${esc(s.motherName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mother Mobile</span><input name="motherMobile" value="${esc(s.motherMobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Academic Year</span><select id="dynStuYr" name="academicYear" class="px-3 py-2 rounded border border-border">${YEARS.map(y => `<option ${initY === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Semester</span><select id="dynStuSem" name="semester" class="px-3 py-2 rounded border border-border">${SEMS[initY].map(n => `<option value="${n}" ${Number(s.semester || SEMS[initY][0]) === n ? 'selected' : ''}>Semester ${n}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Admission Quota</span><select name="admissionCategory" class="px-3 py-2 rounded border border-border"><option value="">— Select Quota —</option><option value="Convener" ${s.admissionCategory === 'Convener' ? 'selected' : ''}>Convener</option><option value="Management" ${s.admissionCategory === 'Management' ? 'selected' : ''}>Management</option></select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Residence Type</span><select name="residenceType" class="px-3 py-2 rounded border border-border"><option value="">— Select Residence —</option><option value="Hosteller" ${s.residenceType === 'Hosteller' ? 'selected' : ''}>Hosteller</option><option value="Day Scholar" ${s.residenceType === 'Day Scholar' ? 'selected' : ''}>Day Scholar</option></select></label>
              <div class="sm:col-span-2 flex justify-end pt-2"><button type="submit" class="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md">Save Student</button></div>
            </form>`);
          document.getElementById('dynStuYr').onchange = (e) => syncSemSelect(e.target.value, document.getElementById('dynStuSem'), false);
          if (isEdit) {
            if (s.hasPhoto && s.photoUrl) loadProtectedPhoto(s.photoUrl, document.getElementById('dynStuPhoto'), initials(s.fullName));
            const pBtn = document.getElementById('dynStuPhotoBtn'), pInp = document.getElementById('dynStuPhotoInp');
            pBtn.onclick = () => pInp.click();
            pInp.onchange = async () => {
              if (!pInp.files[0]) return;
              const fd = new FormData(); fd.append('file', pInp.files[0]);
              await withButtonLoading(pBtn, async () => {
                try {
                  const u = await request(`/api/faculty/students/${encodeURIComponent(s.rollNumber)}/photo`, { method: 'POST', body: fd });
                  if (u.hasPhoto && u.photoUrl) loadProtectedPhoto(u.photoUrl, document.getElementById('dynStuPhoto'), initials(u.fullName));
                  toast('Student photo updated.'); await refresh();
                } catch (err) { toast(err.message, true); }
              }, 'Uploading...');
            };
          }
          document.getElementById('dynStuForm').onsubmit = async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.target).entries()); f.semester = Number(f.semester);
            await withButtonLoading(e.target.querySelector('button[type="submit"]'), async () => {
              try { await request('/api/faculty/students', { method: 'POST', body: JSON.stringify(f) }); modal.innerHTML = ''; toast('Student saved.'); await refresh(); } catch (err) { toast(err.message, true); }
            }, 'Saving...');
          };
        };

        const quotaSel = document.getElementById('filter-quota');
        const resSel = document.getElementById('filter-residence');
        let sortDir = 0; // 0 = default, 1 = asc, -1 = desc
        const getFiltered = () => {
          const q = (searchInp?.value || '').trim().toLowerCase();
          const yf = normYear(yearSel?.value);
          const sf = semSel?.value || 'all';
          const qf = quotaSel?.value || '';
          const rf = resSel?.value || '';
          const list = students.filter(s => {
            const yOk = yf === 'All Years' || s.academicYear === yf;
            const sOk = !sf || sf === 'all' || Number(s.semester) === Number(sf);
            const qtOk = !qf || (s.admissionCategory || '').toLowerCase() === qf.toLowerCase();
            const rsOk = !rf || (s.residenceType || '').toLowerCase() === rf.toLowerCase();
            const qOk = !q || `${s.rollNumber} ${s.fullName} ${s.email || ''}`.toLowerCase().includes(q);
            return yOk && sOk && qtOk && rsOk && qOk;
          });
          if (sortDir !== 0) {
            const rank = (y) => y === 'Second Year' ? 2 : y === 'Third Year' ? 3 : y === 'Final Year' ? 4 : 9;
            list.sort((a, b) => sortDir * ((rank(a.academicYear) - rank(b.academicYear)) || (Number(a.semester || 0) - Number(b.semester || 0))));
          }
          return list;
        };
        const renderRows = () => {
          const filtered = getFiltered();
          const totalBadge = document.getElementById('stu-total-badge');
          if (totalBadge) totalBadge.textContent = `${students.length} Student${students.length === 1 ? '' : 's'}`;
          if (countLbl) countLbl.textContent = `Showing ${filtered.length} of ${students.length} students`;
          if (!tbody) return;
          tbody.innerHTML = filtered.length ? filtered.map((s, i) => `
            <tr class="student-row hover:bg-surface-subtle transition-colors">
              <td class="px-4 py-3 tabular-nums text-body-md text-on-surface-variant">${i + 1}</td>
              <td class="px-4 py-3 tabular-nums text-body-md text-on-surface font-medium">${esc(s.rollNumber)}</td>
              <td class="px-4 py-3 text-body-md text-on-surface font-medium">${esc(s.fullName)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(s.email || '—')}</td>
              <td class="px-4 py-3 tabular-nums text-body-sm text-on-surface">${esc(s.mobile || '—')}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface">${esc(s.academicYear)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface">Semester ${s.semester}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-teal-surface text-on-teal-surface font-label text-label-sm">Password Set</span></td>
              <td class="px-4 py-3 text-right"><div class="inline-flex items-center gap-1">
                <button type="button" data-stu-edit="${esc(s.rollNumber)}" title="Edit / Photo" class="p-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-background"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                <button type="button" data-stu-pw="${esc(s.rollNumber)}" title="Reset Password" class="p-1.5 rounded text-on-surface-variant hover:text-warning hover:bg-background"><i data-lucide="key-round" class="w-4 h-4"></i></button>
              </div></td>
            </tr>`).join('') : '<tr><td colspan="9" class="px-4 py-8 text-center text-on-surface-variant">No students found.</td></tr>';
          window.lucide?.createIcons();
          tbody.querySelectorAll('[data-stu-edit]').forEach(b => b.onclick = () => { const s = students.find(x => x.rollNumber === b.dataset.stuEdit); if (s) openEditModal(s); });
          tbody.querySelectorAll('[data-stu-pw]').forEach(b => b.onclick = () => {
            const roll = b.dataset.stuPw;
            const m = openModal(`Reset Password — ${roll}`, `<form id="dynRstForm" class="flex flex-col gap-3"><input id="dynRst1" type="password" required minlength="8" placeholder="New password (min 8)" class="px-3 py-2 rounded border border-border"><input id="dynRst2" type="password" required minlength="8" placeholder="Confirm password" class="px-3 py-2 rounded border border-border"><button type="submit" class="py-2 rounded bg-primary text-on-primary font-label text-label-md">Reset Password</button></form>`);
            document.getElementById('dynRstForm').onsubmit = async (e) => {
              e.preventDefault();
              await withButtonLoading(e.target.querySelector('button'), async () => {
                try { await request(`/api/faculty/students/${encodeURIComponent(roll)}/reset-password`, { method: 'POST', body: JSON.stringify({ newPassword: document.getElementById('dynRst1').value, confirmPassword: document.getElementById('dynRst2').value }) }); m.innerHTML = ''; toast('Password reset.'); } catch (err) { toast(err.message, true); }
              }, 'Resetting...');
            };
          });
        };

        const refresh = async () => { students = await request('/api/faculty/students'); renderRows(); };
        try { await refresh(); } finally { hidePageSkeleton(); }
        if (yearSel && semSel) {
          syncSemSelect(normYear(yearSel.value), semSel, true);
          yearSel.onchange = () => { syncSemSelect(normYear(yearSel.value), semSel, true); renderRows(); };
          semSel.onchange = renderRows;
        }
        const sortBtn = document.getElementById('sort-year-sem');
        if (sortBtn) sortBtn.onclick = () => { sortDir = sortDir === 1 ? -1 : 1; renderRows(); };
        if (quotaSel) quotaSel.onchange = renderRows;
        if (resSel) resSel.onchange = renderRows;
        searchInp?.addEventListener('input', renderRows);
        const EXPORT_FIELDS = [
          ['rollNumber', 'Roll Number'],
          ['admissionNumber', 'Admission Number'],
          ['fullName', 'Student Name'],
          ['email', 'Email'],
          ['mobile', 'Mobile'],
          ['dateOfBirth', 'Date of Birth'],
          ['bloodGroup', 'Blood Group'],
          ['fatherName', 'Father Name'],
          ['fatherMobile', 'Father Mobile'],
          ['motherName', 'Mother Name'],
          ['motherMobile', 'Mother Mobile'],
          ['academicYear', 'Academic Year'],
          ['semester', 'Semester'],
          ['admissionCategory', 'Admission Quota'],
          ['residenceType', 'Residence Type']
        ];
        const openExportModal = () => {
          const rows = getFiltered();
          const m = openModal(`Export Student Details (${rows.length})`, `
            <div class="flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <p class="font-body text-body-sm text-on-surface-variant">Select the student fields to include in the exported file:</p>
                <button type="button" id="exp-toggle-all" class="font-label text-label-sm text-primary hover:underline">Deselect All</button>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${EXPORT_FIELDS.map(([k, lbl]) => `<label class="flex items-center gap-2 p-2 rounded border border-border hover:bg-surface-subtle cursor-pointer"><input type="checkbox" name="expField" value="${k}" checked class="w-4 h-4 rounded border-border text-primary"><span class="font-body text-body-sm text-on-surface">${lbl}</span></label>`).join('')}
              </div>
              <div class="flex justify-end gap-2 pt-2 border-t border-border">
                <button type="button" id="exp-cancel" class="px-4 py-2 rounded border border-border text-on-surface font-label text-label-md">Cancel</button>
                <button type="button" id="exp-download" class="px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md">Download CSV</button>
              </div>
            </div>`);
          const boxes = [...m.querySelectorAll('input[name="expField"]')];
          const togBtn = document.getElementById('exp-toggle-all');
          togBtn.onclick = () => {
            const allChecked = boxes.every(b => b.checked);
            boxes.forEach(b => { b.checked = !allChecked; });
            togBtn.textContent = allChecked ? 'Select All' : 'Deselect All';
          };
          document.getElementById('exp-cancel').onclick = () => { m.innerHTML = ''; };
          document.getElementById('exp-download').onclick = () => {
            const chosen = boxes.filter(b => b.checked).map(b => EXPORT_FIELDS.find(f => f[0] === b.value));
            if (!chosen.length) { toast('Select at least one field to export.', true); return; }
            const header = chosen.map(c => c[1]);
            const dataRows = rows.map(s => chosen.map(([k]) => k === 'semester' ? `Semester ${s[k] ?? ''}` : (s[k] ?? '')));
            downloadCsv([header, ...dataRows], 'Students_Details.csv');
            m.innerHTML = '';
            toast(`Exported ${rows.length} student(s).`);
          };
        };
        document.querySelectorAll('button').forEach((b) => {
          const t = b.textContent.trim();
          if (/Add Student/i.test(t)) { const nb = detachClone(b); nb.removeAttribute('onclick'); nb.onclick = () => openEditModal(); }
          if (/Export Excel/i.test(t)) { const nb = detachClone(b); nb.onclick = openExportModal; }
        });
        if (location.search.includes('action=add')) openEditModal();
      })();
    }

    // ==================== BULK STUDENT UPLOAD ====================
    if (path.includes('bulk_student_upload')) {
      const fileInput = document.getElementById('bulk-file-input') || document.querySelector('input[type="file"]');
      const semSel = document.getElementById('bulk-semester');
      const radios = [...document.querySelectorAll('input[name="bulk-year"]')];
      const getSelectedYear = () => radios.find(r => r.checked)?.value || 'Second Year';
      const syncBulkYearUI = () => {
        const y = getSelectedYear();
        radios.forEach(r => {
          const lbl = r.closest('label');
          if (lbl) lbl.className = r.checked
            ? 'p-3 rounded-lg border-2 border-primary bg-primary-surface/40 flex items-center justify-between cursor-pointer'
            : 'p-3 rounded-lg border border-border hover:border-primary flex items-center justify-between cursor-pointer';
        });
        if (semSel) syncSemSelect(y, semSel, false);
      };
      radios.forEach(r => r.addEventListener('change', syncBulkYearUI));
      syncBulkYearUI();

      const browseBtn = [...document.querySelectorAll('button')].find(b => /Browse Files/i.test(b.textContent));
      const confirmBtn = [...document.querySelectorAll('button')].find(b => /Confirm Upload/i.test(b.textContent));
      const sampleBtn = [...document.querySelectorAll('button')].find(b => /Sample Template/i.test(b.textContent));
      const dropZone = document.getElementById('bulk-drop-zone');
      const fNameEl = document.getElementById('bulk-file-name');
      const fMetaEl = document.getElementById('bulk-file-meta');
      const showChosen = (file) => {
        if (!file) return;
        if (fNameEl) { fNameEl.textContent = file.name; fNameEl.className = 'font-label text-label-md text-on-surface'; }
        if (fMetaEl) fMetaEl.textContent = `${(file.size / 1024).toFixed(1)} KB • Ready to upload`;
      };
      if (browseBtn && fileInput) browseBtn.onclick = (e) => { e.stopPropagation(); fileInput.click(); };
      if (dropZone && fileInput) {
        dropZone.onclick = () => fileInput.click();
        dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('border-primary'); };
        dropZone.ondragleave = () => dropZone.classList.remove('border-primary');
        dropZone.ondrop = (e) => {
          e.preventDefault();
          dropZone.classList.remove('border-primary');
          if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            showChosen(e.dataTransfer.files[0]);
          }
        };
        fileInput.onchange = () => { if (fileInput.files[0]) showChosen(fileInput.files[0]); };
      }
      if (sampleBtn) sampleBtn.onclick = () => downloadCsv([['Roll Number','Admission Number','Student Name','Email','Mobile','Father Name','Father Mobile','Mother Name','Mother Mobile','Admission Quota','Residence Type'],['24HR1A3201','24HR1A3201','Sample Student','sample@mtiet.org','9876543210','Father Name','9876543211','Mother Name','9876543212','Convener','Day Scholar']], 'Student_Bulk_Template.csv');
      if (fileInput && confirmBtn) {
        confirmBtn.onclick = async () => {
          const file = fileInput.files?.[0];
          if (!file) { toast('Please select an Excel or CSV file first.', true); return; }
          const fd = new FormData();
          fd.append('file', file);
          fd.append('academicYear', getSelectedYear());
          fd.append('semester', semSel?.value || '3');
          await withButtonLoading(confirmBtn, async () => {
            try {
              const res = await request('/api/faculty/students/bulk-import', { method: 'POST', body: fd });
              const card = document.getElementById('bulk-result-card');
              if (card) card.hidden = false;
              const setR = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v ?? 0; };
              setR('bulk-res-added', res.added);
              setR('bulk-res-updated', res.updated);
              setR('bulk-res-skipped', res.skipped);
              if (fMetaEl) fMetaEl.textContent = `Uploaded • ${res.added} added, ${res.updated} updated`;
              toast(`Uploaded: ${res.added} added, ${res.updated} updated.`);
              setTimeout(() => { location.href = '../student_management/code.html'; }, 800);
            } catch (err) { toast(err.message, true); }
          }, 'Uploading...');
        };
      }
    }

    // ==================== SUBJECTS (ACADEMIC YEARS & SUBJECTS) ====================
    if (path.includes('academic_years_subjects')) {
      (async () => {
        try {
          let [subMap, subDetails, students] = await Promise.all([
            request('/api/faculty/subjects'),
            request('/api/faculty/subjects/details').catch(() => ({})),
            request('/api/faculty/students')
          ]);
          const getMetaFor = (yr, sem, name) => {
            const arr = subDetails?.[`${yr}|${sem}`] || [];
            const hit = arr.find(x => (x.subjectName || '').toLowerCase() === String(name).toLowerCase());
            return hit || { subjectCode: '', subjectShortForm: '', subjectName: name, facultyName: '', facultyId: '' };
          };
          const reloadSubjects = async () => {
            [subMap, subDetails] = await Promise.all([
              request('/api/faculty/subjects'),
              request('/api/faculty/subjects/details').catch(() => ({}))
            ]);
          };
          let selYear = 'Second Year', selSem = 3;
          const yrCards = document.querySelectorAll('main section.grid button');
          const semBtnsWrap = document.querySelector('main section:nth-of-type(2) .flex.items-center.gap-2');
          const tbody = document.getElementById('subjects-tbody');

          const drawSubjects = () => {
            yrCards.forEach((btn, idx) => {
              const yr = YEARS[idx];
              const cnt = students.filter(s => s.academicYear === yr).length;
              const sems = SEMS[yr];
              const badge = btn.querySelector('span.rounded-full'); if (badge) badge.textContent = `${cnt} Students`;
              const subTxt = btn.querySelector('p'); if (subTxt) subTxt.textContent = `Semester ${sems[0]} (${(subMap[`${yr}|${sems[0]}`] || []).length} subjects) • Semester ${sems[1]} (${(subMap[`${yr}|${sems[1]}`] || []).length} subjects)`;
              btn.className = `text-left bg-surface rounded-lg p-gutter-lg shadow-sm flex flex-col gap-2 ${yr === selYear ? 'border-2 border-primary' : 'border border-border hover:border-primary'}`;
              btn.onclick = () => { selYear = yr; selSem = SEMS[yr][0]; drawSubjects(); };
            });

            if (semBtnsWrap) {
              const sems = SEMS[selYear];
              semBtnsWrap.innerHTML = sems.map(n => `<button type="button" data-sem-pick="${n}" class="px-4 py-2 rounded font-label text-label-md ${n === selSem ? 'bg-primary text-on-primary' : 'border border-border text-on-surface hover:bg-surface-subtle'}">Semester ${n} (${(subMap[`${selYear}|${n}`] || []).length} Subjects)</button>`).join('');
              semBtnsWrap.querySelectorAll('[data-sem-pick]').forEach(b => b.onclick = () => { selSem = Number(b.dataset.semPick); drawSubjects(); });
            }

            const list = subMap[`${selYear}|${selSem}`] || [];
            if (tbody) {
              tbody.innerHTML = list.length ? list.map((name, i) => {
                const meta = getMetaFor(selYear, selSem, name);
                const isLab = /lab/i.test(name) || /lab/i.test(meta.subjectShortForm || '');
                return `
                <tr class="hover:bg-surface-subtle">
                  <td class="px-4 py-3 tabular-nums font-label text-label-md">${i + 1}</td>
                  <td class="px-4 py-3 font-mono text-body-sm text-on-surface-variant whitespace-nowrap">${esc(meta.subjectCode || '—')}</td>
                  <td class="px-4 py-3 font-label text-label-md text-on-surface whitespace-nowrap">${esc(meta.subjectShortForm || '—')}</td>
                  <td class="px-4 py-3 text-body-md font-medium">${esc(name)}</td>
                  <td class="px-4 py-3">
                    <input type="text" data-fac-inp="${i}" value="${esc(meta.facultyName || '')}" placeholder="Assign faculty name..." class="px-2.5 py-1.5 rounded border border-border bg-surface text-body-sm text-on-surface" style="min-width:170px;width:100%;">
                  </td>
                  <td class="px-4 py-3">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <input type="text" data-facid-inp="${i}" value="${esc(meta.facultyId || '')}" placeholder="ID" class="px-2.5 py-1.5 rounded border border-border bg-surface text-body-sm font-mono text-on-surface" style="width:92px;">
                      <button type="button" data-fac-save="${i}" class="px-2.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm">Save</button>
                    </div>
                  </td>
                  <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full ${isLab ? 'bg-teal-surface text-on-teal-surface' : 'bg-primary-surface text-on-primary-surface'} font-label text-label-sm">${isLab ? 'Practical' : 'Theory'}</span></td>
                  <td class="px-4 py-3 text-right">
                    <div style="display:inline-flex;align-items:center;gap:4px;">
                      <button type="button" data-edit-sub="${i}" title="Edit Subject" class="p-1.5 rounded text-on-surface-variant hover:text-primary"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                      <button type="button" data-del-sub="${i}" title="Delete Subject" class="p-1.5 rounded text-on-surface-variant hover:text-danger"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                    </div>
                  </td>
                </tr>`;
              }).join('') : '<tr><td colspan="8" class="px-4 py-8 text-center text-on-surface-variant">No subjects configured for this semester. Click Add Subject.</td></tr>';
              window.lucide?.createIcons();
              tbody.querySelectorAll('[data-fac-save]').forEach(b => {
                const idx = Number(b.dataset.facSave);
                const inp = tbody.querySelector(`[data-fac-inp="${idx}"]`);
                const idInp = tbody.querySelector(`[data-facid-inp="${idx}"]`);
                const doSave = async () => {
                  const facName = (inp?.value || '').trim();
                  const facId = (idInp?.value || '').trim();
                  await withButtonLoading(b, async () => {
                    try {
                      await request('/api/faculty/subjects/faculty', {
                        method: 'PUT',
                        body: JSON.stringify({ academicYear: selYear, semester: selSem, subjectName: list[idx], facultyName: facName, facultyId: facId })
                      });
                      await reloadSubjects();
                      toast(`Saved faculty for ${list[idx]}.`);
                    } catch (err) { toast(err.message, true); }
                  }, '...');
                };
                b.onclick = doSave;
                inp?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); doSave(); } });
                idInp?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); doSave(); } });
              });
              tbody.querySelectorAll('[data-edit-sub]').forEach(b => b.onclick = () => {
                const idx = Number(b.dataset.editSub);
                const curName = list[idx];
                const meta = getMetaFor(selYear, selSem, curName);
                const em = openModal(`Edit Subject — ${selYear} (Semester ${selSem})`, `
                  <form id="subEditForm" class="flex flex-col gap-2.5">
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                      <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Subject Code
                        <input id="subEdCode" type="text" value="${esc(meta.subjectCode || '')}" placeholder="e.g. 25MMABS403" class="px-3 py-2 rounded border border-border bg-surface text-body-sm font-mono text-on-surface">
                      </label>
                      <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Short Form
                        <input id="subEdShort" type="text" value="${esc(meta.subjectShortForm || '')}" placeholder="e.g. OT" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                      </label>
                    </div>
                    <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Subject Name *
                      <input id="subEdName" type="text" required value="${esc(curName)}" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                    </label>
                    <div style="display:grid;grid-template-columns:1fr 120px;gap:10px;">
                      <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Name of the Faculty
                        <input id="subEdFac" type="text" value="${esc(meta.facultyName || '')}" placeholder="Faculty name" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                      </label>
                      <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Faculty ID
                        <input id="subEdFacId" type="text" value="${esc(meta.facultyId || '')}" placeholder="ID" class="px-3 py-2 rounded border border-border bg-surface text-body-sm font-mono text-on-surface">
                      </label>
                    </div>
                    <div style="display:flex;gap:8px;margin-top:4px;">
                      <button type="submit" id="subEdSave" class="flex-1 py-2.5 rounded bg-primary text-on-primary font-label text-label-md">Save Changes</button>
                      <button type="button" id="subEdCancel" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Cancel</button>
                    </div>
                  </form>`);
                document.getElementById('subEdCancel').onclick = () => { em.innerHTML = ''; };
                document.getElementById('subEditForm').onsubmit = async (ev) => {
                  ev.preventDefault();
                  const newName = document.getElementById('subEdName').value.trim();
                  if (!newName) { toast('Subject Name is required.', true); return; }
                  await withButtonLoading(document.getElementById('subEdSave'), async () => {
                    try {
                      await request('/api/faculty/subjects/item', {
                        method: 'PUT',
                        body: JSON.stringify({
                          academicYear: selYear,
                          semester: selSem,
                          originalSubjectName: curName,
                          subjectCode: document.getElementById('subEdCode').value.trim(),
                          subjectShortForm: document.getElementById('subEdShort').value.trim(),
                          subjectName: newName,
                          facultyName: document.getElementById('subEdFac').value.trim(),
                          facultyId: document.getElementById('subEdFacId').value.trim()
                        })
                      });
                      await reloadSubjects(); em.innerHTML = ''; drawSubjects();
                      toast(`Updated ${newName}.`);
                    } catch (err) { toast(err.message, true); }
                  }, 'Saving...');
                };
              });
              tbody.querySelectorAll('[data-del-sub]').forEach(b => b.onclick = () => {
                const subName = list[Number(b.dataset.delSub)];
                const dm = openModal('Delete Subject', `
                  <p class="font-body text-body-sm text-on-surface">Are you sure you want to delete <strong>${esc(subName)}</strong> from ${esc(selYear)} (Semester ${selSem})?</p>
                  <p class="font-body text-body-sm text-on-surface-variant">Existing student attendance and marks history will remain preserved.</p>
                  <div style="display:flex;gap:8px;margin-top:8px;">
                    <button type="button" id="subDelConfirm" class="flex-1 py-2.5 rounded font-label text-label-md" style="background:#DC2626;color:#fff;">Delete</button>
                    <button type="button" id="subDelCancel" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Cancel</button>
                  </div>`);
                document.getElementById('subDelCancel').onclick = () => { dm.innerHTML = ''; };
                document.getElementById('subDelConfirm').onclick = async (ev) => {
                  await withButtonLoading(ev.currentTarget, async () => {
                    try {
                      const qs = `academicYear=${encodeURIComponent(selYear)}&semester=${encodeURIComponent(selSem)}&subjectName=${encodeURIComponent(subName)}`;
                      await request(`/api/faculty/subjects/item?${qs}`, { method: 'DELETE' });
                      await reloadSubjects(); dm.innerHTML = ''; drawSubjects();
                      toast(`Deleted ${subName}.`);
                    } catch (err) { toast(err.message, true); }
                  }, 'Deleting...');
                };
              });
            }
          };
          drawSubjects();

          const addBtn = [...document.querySelectorAll('button')].find(b => /Add Subject/i.test(b.textContent));
          if (addBtn) {
            addBtn.onclick = () => {
              const yearOpts = YEARS.map(y => `<option value="${y}" ${y === selYear ? 'selected' : ''}>${y}</option>`).join('');
              const semOptsFor = (y) => (SEMS[y] || [3, 4]).map(n => `<option value="${n}" ${n === selSem ? 'selected' : ''}>Semester ${n}</option>`).join('');
              const m = openModal(`Add Subject — ${selYear} (Semester ${selSem})`, `
                <div style="display:flex;gap:8px;margin-bottom:4px;">
                  <button type="button" id="subModeManual" class="flex-1 py-2 px-3 rounded-lg font-label text-label-md bg-primary text-on-primary">Add Manually</button>
                  <button type="button" id="subModeUpload" class="flex-1 py-2 px-3 rounded-lg font-label text-label-md border border-border text-on-surface hover:bg-surface-subtle">Upload Excel / CSV</button>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Academic Year
                    <select id="subAddYear" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">${yearOpts}</select>
                  </label>
                  <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Semester
                    <select id="subAddSem" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">${semOptsFor(selYear)}</select>
                  </label>
                </div>

                <form id="subManualForm" class="flex flex-col gap-2.5">
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                    <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Subject Code
                      <input id="subAddCode" type="text" placeholder="e.g. 25MMABS403" class="px-3 py-2 rounded border border-border bg-surface text-body-sm font-mono text-on-surface">
                    </label>
                    <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Short Form
                      <input id="subAddShort" type="text" placeholder="e.g. OT" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                    </label>
                  </div>
                  <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Subject Name *
                    <input id="subAddName" type="text" required placeholder="e.g. Optimization Techniques" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                  </label>
                  <div style="display:grid;grid-template-columns:1fr 120px;gap:10px;">
                    <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Name of the Faculty
                      <input id="subAddFac" type="text" placeholder="e.g. Mrs. B. SHIREESHA" class="px-3 py-2 rounded border border-border bg-surface text-body-sm text-on-surface">
                    </label>
                    <label class="flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">Faculty ID
                      <input id="subAddFacId" type="text" placeholder="e.g. 1689" class="px-3 py-2 rounded border border-border bg-surface text-body-sm font-mono text-on-surface">
                    </label>
                  </div>
                  <div style="display:flex;gap:8px;margin-top:4px;">
                    <button type="submit" id="subAddSubmit" class="flex-1 py-2.5 rounded bg-primary text-on-primary font-label text-label-md">Save &amp; Add Next</button>
                    <button type="button" id="subAddDone" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Done</button>
                  </div>
                  <div id="subAddedWrap" hidden style="margin-top:6px;padding:8px 10px;border-radius:8px;background:#F0FDF4;border:1px solid #BBF7D0;">
                    <p style="font-size:11px;font-weight:600;color:#166534;margin:0 0 4px;">Saved in this session (<span id="subAddedCount">0</span>):</p>
                    <div id="subAddedList" style="display:flex;flex-direction:column;gap:3px;max-height:110px;overflow-y:auto;font-size:12px;color:#14532D;"></div>
                  </div>
                </form>

                <div id="subUploadPanel" hidden class="flex flex-col gap-3">
                  <div style="padding:10px 12px;border-radius:8px;background:#F1F5F9;border:1px solid #E2E8F0;font-size:12px;color:#475569;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong style="color:#0F172A;">Required Columns (.xlsx, .xls, .csv):</strong>
                      <button type="button" id="subTplDlBtn" class="font-label text-label-sm text-primary hover:underline">Download Template CSV</button>
                    </div>
                    <p style="margin:4px 0 0;font-family:monospace;color:#334155;">SUBJECT CODE, SUBJECT SHORT FORM, SUBJECT NAME, NAME OF THE FACULTY, FACULTY ID</p>
                  </div>
                  <div id="subDropZone" style="border:2px dashed #CBD5E1;border-radius:10px;padding:18px;text-align:center;cursor:pointer;background:#F8FAFC;">
                    <input id="subFileInput" type="file" accept=".xlsx,.xls,.csv" hidden>
                    <p id="subFileLabel" class="font-body text-body-sm text-on-surface-variant">Click or drag &amp; drop an Excel / CSV file here</p>
                  </div>
                  <button type="button" id="subUploadSubmit" class="py-2.5 rounded bg-primary text-on-primary font-label text-label-md">Upload Subjects</button>
                </div>`);

              const modeMan = document.getElementById('subModeManual');
              const modeUpl = document.getElementById('subModeUpload');
              const manForm = document.getElementById('subManualForm');
              const uplPanel = document.getElementById('subUploadPanel');
              const yrInp = document.getElementById('subAddYear');
              const semInp = document.getElementById('subAddSem');
              yrInp.onchange = () => { semInp.innerHTML = (SEMS[yrInp.value] || [3, 4]).map(n => `<option value="${n}">Semester ${n}</option>`).join(''); };

              const setMode = (isUpload) => {
                manForm.hidden = isUpload;
                uplPanel.hidden = !isUpload;
                modeMan.className = `flex-1 py-2 px-3 rounded-lg font-label text-label-md ${!isUpload ? 'bg-primary text-on-primary' : 'border border-border text-on-surface hover:bg-surface-subtle'}`;
                modeUpl.className = `flex-1 py-2 px-3 rounded-lg font-label text-label-md ${isUpload ? 'bg-primary text-on-primary' : 'border border-border text-on-surface hover:bg-surface-subtle'}`;
              };
              modeMan.onclick = () => setMode(false);
              modeUpl.onclick = () => setMode(true);

              const addedItems = [];
              document.getElementById('subAddDone').onclick = () => { m.innerHTML = ''; };
              manForm.onsubmit = async (e) => {
                e.preventDefault();
                const codeInp = document.getElementById('subAddCode');
                const shortInp = document.getElementById('subAddShort');
                const nameInp = document.getElementById('subAddName');
                const facInp = document.getElementById('subAddFac');
                const facIdInp = document.getElementById('subAddFacId');
                const sCode = codeInp.value.trim();
                const sShort = shortInp.value.trim();
                const sName = nameInp.value.trim();
                const sFac = facInp.value.trim();
                const sFacId = facIdInp.value.trim();
                if (!sName) { toast('Subject Name is required.', true); nameInp.focus(); return; }
                const targetYr = yrInp.value;
                const targetSem = Number(semInp.value);
                await withButtonLoading(document.getElementById('subAddSubmit'), async () => {
                  try {
                    await request('/api/faculty/subjects/item', {
                      method: 'POST',
                      body: JSON.stringify({
                        academicYear: targetYr,
                        semester: targetSem,
                        subjectCode: sCode,
                        subjectShortForm: sShort,
                        subjectName: sName,
                        facultyName: sFac,
                        facultyId: sFacId
                      })
                    });
                    selYear = targetYr; selSem = targetSem;
                    await reloadSubjects(); drawSubjects();
                    addedItems.unshift({ sCode, sShort, sName, sFac, sFacId, targetYr, targetSem });
                    const wrap = document.getElementById('subAddedWrap');
                    const cnt = document.getElementById('subAddedCount');
                    const listEl = document.getElementById('subAddedList');
                    if (wrap) wrap.hidden = false;
                    if (cnt) cnt.textContent = String(addedItems.length);
                    if (listEl) {
                      listEl.innerHTML = addedItems.map(x => `<div>• <strong>${esc(x.sShort || x.sCode || 'SUB')}</strong> — ${esc(x.sName)}${x.sFac ? ` (${esc(x.sFac)}${x.sFacId ? ' #' + esc(x.sFacId) : ''})` : ''}</div>`).join('');
                    }
                    codeInp.value = '';
                    shortInp.value = '';
                    nameInp.value = '';
                    facInp.value = '';
                    facIdInp.value = '';
                    codeInp.focus();
                    toast(`Saved ${sName}. Ready for next subject.`);
                  } catch (err) { toast(err.message, true); }
                }, 'Saving...');
              };

              document.getElementById('subTplDlBtn').onclick = () => {
                downloadCsv([
                  ['SUBJECT CODE', 'SUBJECT SHORT FORM', 'SUBJECT NAME', 'NAME OF THE FACULTY', 'FACULTY ID'],
                  ['25MMABS403', 'OT', 'Optimization Techniques', 'Mrs.B. SHIREESHA', '1689'],
                  ['25MMABS402', 'SMDS', 'Statistical Methods for Data science', 'Mrs.MANJULA', '165'],
                  ['25MDSPC401', 'DE', 'Data Engineering', 'Ms.C SUMA', '1648'],
                  ['25MCSPC402', 'DBMS', 'Database Management Systems', 'Mrs. DIVYA NATARAJ', '1615'],
                  ['25MECES302', 'DL&CO', 'Digital Logic & Computer Organization', 'Mr.T.JAYA PRAKASH REDDY', '944'],
                  ['25MDSPC402', 'DE LAB', 'Data Engineering Lab', 'Ms.C SUMA / Mrs. DIVYA NATARAJ', '1648/1615'],
                  ['25MCSPC405', 'DBMS LAB', 'Database Management Systems Lab', 'Mrs. DIVYA NATARAJ / Mr. S. SHOAIB', '1615/1460'],
                  ['', 'AI-TOOLS', 'AI TOOLS AND APPLICATIONS LAB', 'Mr. SHAIK SAIFULLA/Mrs.B. SHIREESHA', '1609/1689'],
                  ['25MSHMS404', 'DTI', 'Design Thinking & Innovation', 'Mr.M.MUNIBABU', '1190'],
                  ['25MTPSC401', 'TECH', 'TECHNICAL', 'Mr.PRAVEEN', '1421'],
                  ['25MTPSC401', 'APT', 'APTITUDE', 'Mr.H. YASIN', '1646'],
                  ['25MTPSC401', 'REAS', 'REASONING', 'Mr.JAYA CHANDRA', '1114'],
                  ['25MTPSC401', 'COMM', 'COMMUNICATION', 'Mr.A.HARISH SHARMA', '1221']
                ], 'Subjects_Template.csv');
              };

              const dropZ = document.getElementById('subDropZone');
              const fInp = document.getElementById('subFileInput');
              const fLbl = document.getElementById('subFileLabel');
              dropZ.onclick = () => fInp.click();
              dropZ.ondragover = (ev) => { ev.preventDefault(); dropZ.style.borderColor = '#2563EB'; };
              dropZ.ondragleave = () => { dropZ.style.borderColor = '#CBD5E1'; };
              dropZ.ondrop = (ev) => {
                ev.preventDefault(); dropZ.style.borderColor = '#CBD5E1';
                if (ev.dataTransfer.files?.length) { fInp.files = ev.dataTransfer.files; fLbl.textContent = ev.dataTransfer.files[0].name; }
              };
              fInp.onchange = () => { if (fInp.files?.[0]) fLbl.textContent = fInp.files[0].name; };

              document.getElementById('subUploadSubmit').onclick = async (e) => {
                const file = fInp.files?.[0];
                if (!file) { toast('Please select an Excel or CSV file first.', true); return; }
                const targetYr = yrInp.value;
                const targetSem = Number(semInp.value);
                const fd = new FormData();
                fd.append('file', file);
                fd.append('academicYear', targetYr);
                fd.append('semester', String(targetSem));
                await withButtonLoading(e.currentTarget, async () => {
                  try {
                    const res = await request('/api/faculty/subjects/bulk-import', { method: 'POST', body: fd });
                    selYear = targetYr; selSem = targetSem;
                    await reloadSubjects(); m.innerHTML = ''; drawSubjects();
                    toast(`Imported: ${res.added ?? 0} added, ${res.updated ?? 0} updated.`);
                  } catch (err) { toast(err.message, true); }
                }, 'Uploading...');
              };
            };
          }
        } catch (err) { toast(err.message, true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== ACADEMIC PROGRESSION ====================
    if (path.includes('academic_progression')) {
      (async () => {
        let students = [];
        try { students = await request('/api/faculty/students'); } finally { hidePageSkeleton(); }
        const curY = document.getElementById('prog-cur-year');
        const curS = document.getElementById('prog-cur-sem');
        const trgY = document.getElementById('prog-target-year');
        const trgS = document.getElementById('prog-target-sem');
        const tbody = document.getElementById('prog-tbody');
        const selAll = document.getElementById('prog-select-all');
        const submitBtn = document.getElementById('prog-submit-btn');

        const nextStep = (yr, sem) => {
          const s = Number(sem);
          if (s === 3) return ['Second Year', 4];
          if (s === 4) return ['Third Year', 5];
          if (s === 5) return ['Third Year', 6];
          if (s === 6) return ['Final Year', 7];
          return ['Final Year', 8];
        };

        const syncTargetOrder = () => {
          const [ny, ns] = nextStep(curY.value, curS.value);
          trgY.value = ny;
          syncSemSelect(ny, trgS, false);
          trgS.value = String(ns);
        };

        syncSemSelect(curY.value, curS, false);
        syncTargetOrder();

        const drawProg = async () => {
          const list = students.filter(s => s.academicYear === curY.value && Number(s.semester) === Number(curS.value));
          let extByRoll = {};
          try {
            const mks = await request(`/api/faculty/marks?academicYear=${encodeURIComponent(curY.value)}&semester=${Number(curS.value)}`);
            mks.forEach(m => {
              if (m.externalMarks != null && m.externalMarks !== '') {
                if (!extByRoll[m.rollNumber]) extByRoll[m.rollNumber] = { sum: 0, count: 0 };
                extByRoll[m.rollNumber].sum += Number(m.externalMarks);
                extByRoll[m.rollNumber].count++;
              }
            });
          } catch {}
          tbody.innerHTML = list.length ? list.map(s => {
            const ext = extByRoll[s.rollNumber];
            const extTxt = ext ? `${ext.sum} (${ext.count} subj)` : '—';
            return `
            <tr class="hover:bg-surface-subtle">
              <td class="px-4 py-3"><input type="checkbox" class="prog-chk rounded border-border text-primary" value="${esc(s.rollNumber)}"></td>
              <td class="px-4 py-3 tabular-nums font-medium">${esc(s.rollNumber)}</td>
              <td class="px-4 py-3">${esc(s.fullName)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(s.academicYear)} • Sem ${s.semester}</td>
              <td class="px-4 py-3 tabular-nums font-medium">${esc(extTxt)}</td>
            </tr>`;
          }).join('') : '<tr><td colspan="5" class="px-4 py-8 text-center text-on-surface-variant">No students in this year &amp; semester.</td></tr>';
        };
        drawProg();

        curY.onchange = () => { syncSemSelect(curY.value, curS, false); syncTargetOrder(); drawProg(); };
        curS.onchange = () => { syncTargetOrder(); drawProg(); };
        trgY.onchange = () => syncSemSelect(trgY.value, trgS, false);
        selAll.onchange = () => document.querySelectorAll('.prog-chk').forEach(c => { c.checked = selAll.checked; });
        submitBtn.onclick = async () => {
          const rolls = [...document.querySelectorAll('.prog-chk:checked')].map(c => c.value);
          if (!rolls.length) { toast('Select at least one student to promote.', true); return; }
          await withButtonLoading(submitBtn, async () => {
            try {
              const res = await request('/api/faculty/promote', { method: 'POST', body: JSON.stringify({ rollNumbers: rolls, targetYear: trgY.value, targetSemester: Number(trgS.value) }) });
              students = await request('/api/faculty/students'); drawProg(); toast(`Promoted ${res.promoted} student(s).`);
            } catch (err) { toast(err.message, true); }
          }, 'Promoting...');
        };
      })();
    }

    // ==================== ATTENDANCE MANAGEMENT ====================
    if (path.includes('attendance_management') || path.includes('faculty_mobile_attendance')) {
      (async () => {
        const tbody = document.getElementById('att-tbody');
        const searchInp = detachClone(document.getElementById('att-search') || document.querySelector('input[type="search"]'));
        const selects = [...document.querySelectorAll('select')].map(detachClone);
        const yrSel = selects[0], semSel = selects[1], monthSel = selects[2], calYrSel = selects[3], sortSel = selects[4];
        const now = new Date();
        let curYear = now.getFullYear(), curMonth = now.getMonth() + 1, curAcad = 'All Years', curSem = '';
        let lastAttRows = [], lastAttSubs = [];
        const parseMonthVal = (v) => {
          const n = Number(v);
          if (n >= 1 && n <= 12) return n;
          const idx = MONTHS.findIndex(m => m.toLowerCase() === String(v || '').trim().toLowerCase());
          return idx >= 0 ? idx + 1 : curMonth;
        };
        const sortAttRows = (list) => {
          const mode = sortSel?.value || 'roll-asc';
          const out = [...list];
          if (mode === 'roll-desc') out.sort((a, b) => String(b.rollNumber || '').localeCompare(String(a.rollNumber || '')));
          else if (mode === 'name-asc') out.sort((a, b) => String(a.fullName || '').localeCompare(String(b.fullName || '')));
          else if (mode === 'pct-desc') out.sort((a, b) => Number(b.percentage || 0) - Number(a.percentage || 0));
          else if (mode === 'pct-asc') out.sort((a, b) => Number(a.percentage || 0) - Number(b.percentage || 0));
          else out.sort((a, b) => String(a.rollNumber || '').localeCompare(String(b.rollNumber || '')));
          return out;
        };
        const renderAttRows = () => {
          const qStr = (searchInp?.value || '').trim().toLowerCase();
          const filtered = sortAttRows(lastAttRows.filter(r => !qStr || `${r.rollNumber} ${r.fullName}`.toLowerCase().includes(qStr)));
          const subEl = document.getElementById('att-table-subtitle');
          if (subEl) subEl.textContent = `Showing ${MONTHS[curMonth - 1] || ''} ${curYear} • ${curAcad}${curSem && curSem !== 'all' ? ' • Sem ' + curSem : ''}`;
          if (tbody) {
            tbody.innerHTML = filtered.length ? filtered.map((r, i) => {
              const v = Number(r.percentage || 0);
              const tot = Number(r.totalClasses || 0);
              const att = Number(r.attendedClasses ?? r.totalPresent ?? 0);
              const abs = Math.max(0, tot - att);
              return `<tr class="hover:bg-surface-subtle"><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 tabular-nums font-label">${esc(r.rollNumber)}</td><td class="px-4 py-3">${esc(r.fullName)}</td><td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(r.academicYear)} • Sem ${r.semester}</td><td class="px-4 py-3 tabular-nums">${tot}</td><td class="px-4 py-3 tabular-nums">${att}</td><td class="px-4 py-3 tabular-nums">${abs}</td><td class="px-4 py-3 tabular-nums font-label ${v >= 75 ? 'text-on-success-surface' : 'text-on-danger-surface'}">${v}%</td><td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${v >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${v >= 75 ? 'Eligible' : 'At Risk'}</span></td><td class="px-4 py-3 text-right"><button type="button" data-att-detail="${esc(r.rollNumber)}" class="px-2.5 py-1 rounded border border-border text-label-sm">View</button></td></tr>`;
            }).join('') : '<tr><td colspan="10" class="px-4 py-8 text-center text-on-surface-variant">Attendance is coming soon for this month.</td></tr>';
            tbody.querySelectorAll('[data-att-detail]').forEach(b => b.onclick = () => {
              const r = lastAttRows.find(x => x.rollNumber === b.dataset.attDetail);
              if (r) openModal(`${r.fullName} (${r.rollNumber})`, `<div class="space-y-2">${lastAttSubs.map(s => `<div class="p-2.5 rounded bg-surface-subtle border border-border flex justify-between"><span>${esc(s)}</span><b class="tabular-nums">${(r.subjectPresent ?? r.subjects)?.[s] ?? 0} / ${(r.subjectTotal ?? r.subjectTotals)?.[s] ?? 0}</b></div>`).join('')}</div>`);
            });
          }
        };

        const loadAtt = async () => {
          try {
            const q = `year=${curYear}&month=${curMonth}&academicYear=${encodeURIComponent(curAcad)}${curSem && curSem !== 'all' ? '&semester=' + curSem : ''}`;
            const data = await request(`/api/faculty/attendance?${q}`);
            const rows = data.rows || [], subs = data.subjects || [];
            lastAttRows = rows;
            lastAttSubs = subs;
            const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            const conducted = data.totalConducted ?? (rows[0]?.totalClasses ?? 0);
            const atRisk = data.atRiskCount ?? data.below75Count ?? rows.filter(r => Number(r.percentage || 0) < 75).length;
            const eligible = data.eligibleCount ?? Math.max(0, rows.length - atRisk);
            setEl('kpi-total', data.totalStudents ?? rows.length);
            setEl('kpi-conducted', conducted);
            setEl('kpi-avg', (data.averagePercentage ?? 0) + '%');
            setEl('kpi-eligible', eligible);
            setEl('kpi-risk', atRisk);
            renderAttRows();
          } catch (err) { toast(err.message, true); }
        };

        if (yrSel && semSel) {
          syncSemSelect(curAcad, semSel, true);
          yrSel.onchange = () => { curAcad = normYear(yrSel.value); syncSemSelect(curAcad, semSel, true); curSem = semSel.value; loadAtt(); };
          semSel.onchange = () => { curSem = semSel.value; loadAtt(); };
        }
        if (monthSel) {
          monthSel.value = String(curMonth);
          monthSel.onchange = () => { curMonth = parseMonthVal(monthSel.value); loadAtt(); };
        }
        if (calYrSel) {
          calYrSel.value = String(curYear);
          calYrSel.onchange = () => { curYear = Number(calYrSel.value) || curYear; loadAtt(); };
        }
        if (sortSel) sortSel.onchange = renderAttRows;

        const upModal = document.getElementById('upload-modal');
        const openUpBtn = detachClone(document.getElementById('btn-open-upload'));
        const upAcadSem = document.getElementById('up-acad-sem');
        const upMonth = document.getElementById('up-month');
        const upCalYr = document.getElementById('up-cal-year');
        const upFile = document.getElementById('up-file-input') || upModal?.querySelector('input[type="file"]');
        const upFileLbl = document.getElementById('up-file-label');
        const upDrop = document.getElementById('up-drop-zone');
        let subMapCache = null;
        const renderUploadTemplate = async () => {
          if (!upAcadSem) return;
          try { if (!subMapCache) subMapCache = await request('/api/faculty/subjects'); } catch { subMapCache = {}; }
          const [yName, sNum] = (upAcadSem.value || 'Second Year|3').split('|');
          const subs = subMapCache?.[`${yName}|${sNum}`] || [];
          const tplLbl = document.getElementById('up-tpl-label');
          const headEl = document.getElementById('up-tpl-head');
          const bodyEl = document.getElementById('up-tpl-body');
          if (tplLbl) tplLbl.textContent = `${yName} • Sem ${sNum} (${subs.length} subject${subs.length === 1 ? '' : 's'})`;
          const cols = ['S.NO', 'Admission No.', 'NAME OF THE STUDENT', ...subs, 'TOTAL', '%'];
          if (headEl) headEl.innerHTML = `<tr>${cols.map(c => `<th class="px-2.5 py-2 font-label text-on-surface whitespace-nowrap">${esc(c)}</th>`).join('')}</tr>`;
          if (bodyEl) {
            bodyEl.innerHTML = subs.length
              ? `<tr class="bg-primary-surface/40 font-label text-on-surface"><td colspan="3" class="px-2.5 py-2 whitespace-nowrap">TOTAL NO. OF CLASSES</td>${subs.map(() => '<td class="px-2.5 py-2 text-on-surface-variant">0</td>').join('')}<td class="px-2.5 py-2">0</td><td class="px-2.5 py-2">100</td></tr>`
              : `<tr><td colspan="5" class="px-3 py-4 text-center text-on-surface-variant">No subjects configured for ${esc(yName)} Sem ${esc(sNum)}. Add subjects in the Subjects page first.</td></tr>`;
          }
        };
        if (upMonth) upMonth.value = String(curMonth);
        if (upCalYr) upCalYr.value = String(curYear);
        if (upAcadSem) upAcadSem.onchange = renderUploadTemplate;
        const dlTplBtn = document.getElementById('up-dl-tpl');
        if (dlTplBtn) {
          dlTplBtn.onclick = () => {
            const [yName, sNum] = (upAcadSem?.value || 'Second Year|3').split('|');
            const subs = subMapCache?.[`${yName}|${sNum}`] || [];
            const header = ['S.NO', 'Admission No.', 'NAME OF THE STUDENT', ...subs, 'TOTAL', '%'];
            const totalRow = ['', 'TOTAL NO. OF CLASSES', '', ...subs.map(() => 0), 0, 100];
            downloadCsv([header, totalRow], `Attendance_Template_${yName.replace(/\s+/g, '_')}_Sem${sNum}.csv`);
          };
        }
        if (upFile && upFileLbl) {
          upFile.onchange = () => { if (upFile.files[0]) upFileLbl.innerHTML = `Selected File: <strong class="text-primary">${esc(upFile.files[0].name)}</strong>`; };
        }
        if (upDrop && upFile) {
          upDrop.ondragover = (e) => { e.preventDefault(); upDrop.classList.add('border-primary'); };
          upDrop.ondragleave = () => upDrop.classList.remove('border-primary');
          upDrop.ondrop = (e) => {
            e.preventDefault();
            upDrop.classList.remove('border-primary');
            if (e.dataTransfer.files.length) {
              upFile.files = e.dataTransfer.files;
              if (upFileLbl) upFileLbl.innerHTML = `Selected File: <strong class="text-primary">${esc(e.dataTransfer.files[0].name)}</strong>`;
            }
          };
        }
        if (openUpBtn && upModal) openUpBtn.onclick = () => { upModal.classList.remove('hidden'); renderUploadTemplate(); };
        const closeUp = () => upModal?.classList.add('hidden');
        document.getElementById('close-upload-modal')?.addEventListener('click', closeUp);
        document.getElementById('cancel-upload-modal')?.addEventListener('click', closeUp);

        const confirmUp = detachClone(document.getElementById('confirm-upload-btn'));
        if (upModal && confirmUp) {
          confirmUp.onclick = async () => {
            const f = upFile?.files?.[0];
            if (!f) { toast('Choose an Excel/CSV attendance file first.', true); return; }
            const [yName, sNum] = (upAcadSem?.value || 'Second Year|3').split('|');
            const fd = new FormData();
            fd.append('file', f);
            fd.append('academicYear', yName || 'Second Year');
            fd.append('semester', sNum || '3');
            fd.append('year', String(upCalYr?.value || curYear));
            fd.append('month', String(upMonth?.value || curMonth));
            await withButtonLoading(confirmUp, async () => {
              try {
                const res = await request('/api/faculty/attendance/bulk-import', { method: 'POST', body: fd });
                upModal.classList.add('hidden');
                curAcad = yName || curAcad;
                curSem = sNum || curSem;
                curYear = Number(upCalYr?.value || curYear);
                curMonth = Number(upMonth?.value || curMonth);
                if (yrSel) yrSel.value = curAcad;
                if (semSel) { syncSemSelect(curAcad, semSel, true); semSel.value = String(curSem); }
                if (monthSel) monthSel.value = String(curMonth);
                if (calYrSel) calYrSel.value = String(curYear);
                toast(`Imported ${res.updated} records (${res.unmatched} unmatched).`, res.updated === 0 && res.unmatched > 0);
                if (location.search.includes('action=upload')) history.replaceState(null, '', 'code.html');
                await loadAtt();
              } catch (err) { toast(err.message, true); }
            }, 'Importing...');
          };
        }
        const expAttBtn = detachClone(document.getElementById('btn-export-attendance'));
        if (expAttBtn) {
          expAttBtn.onclick = () => {
            const monthLabel = MONTHS[curMonth - 1] || `Month ${curMonth}`;
            if (!lastAttRows.length) {
              const nm = openModal('No Attendance to Export', `
                <p class="font-body text-body-sm text-on-surface">Attendance is coming soon for <strong>${esc(monthLabel)} ${curYear}</strong> (${esc(curAcad)}${curSem && curSem !== 'all' ? ' • Sem ' + esc(curSem) : ''}).</p>
                <p class="font-body text-body-sm text-on-surface-variant">Upload attendance for this month first, then click <strong>Export Excel</strong> again.</p>
                <button type="button" id="attExpNoOk" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">OK</button>`);
              document.getElementById('attExpNoOk').onclick = () => { nm.innerHTML = ''; };
              return;
            }
            const baseName = `Attendance_${curAcad.replace(/\s+/g, '_')}_${curYear}-${String(curMonth).padStart(2, '0')}`;
            const em = openModal('Export Attendance Information', `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
                <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Period:</strong><br>${esc(monthLabel)} ${curYear}</div>
                <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Target:</strong><br>${esc(curAcad)}${curSem && curSem !== 'all' ? ' • Semester ' + esc(curSem) : ''}</div>
                <div style="padding:8px 10px;border-radius:8px;background:#EFF6FF;color:#1D4ED8;"><strong>Students:</strong><br>${lastAttRows.length} student(s)</div>
                <div style="padding:8px 10px;border-radius:8px;background:#EFF6FF;color:#1D4ED8;"><strong>Subjects Included:</strong><br>${lastAttSubs.length} subject(s)</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#F8FAFC;border:1px solid #E2E8F0;font-size:12px;color:#334155;">
                <strong>Subjects:</strong> ${esc(lastAttSubs.join(', ') || '—')}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="attExpXlsx" class="flex-1 py-2.5 rounded bg-primary text-on-primary font-label text-label-md">Download Excel (.xlsx)</button>
                <button type="button" id="attExpCsv" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Download CSV</button>
                <button type="button" id="attExpCancel" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Cancel</button>
              </div>`);
            document.getElementById('attExpCancel').onclick = () => { em.innerHTML = ''; };
            document.getElementById('attExpXlsx').onclick = async (ev) => {
              await withButtonLoading(ev.currentTarget, async () => {
                try {
                  const qs = `year=${curYear}&month=${curMonth}&academicYear=${encodeURIComponent(curAcad)}${curSem && curSem !== 'all' ? '&semester=' + encodeURIComponent(curSem) : ''}`;
                  const resp = await request(`/api/faculty/attendance/export?${qs}`, { raw: true });
                  const blob = await resp.blob();
                  downloadBlob(blob, `${baseName}.xlsx`);
                  em.innerHTML = '';
                  toast(`Exported ${baseName}.xlsx`);
                } catch (err) { toast(err.message || 'Excel export failed.', true); }
              }, 'Exporting...');
            };
            document.getElementById('attExpCsv').onclick = () => {
              const header = ['S.No', 'Admission Number', 'Student Name', ...lastAttSubs, 'Total Present', 'Total Classes', 'Percentage'];
              const first = lastAttRows[0] || {};
              const totalsMap = first.subjectTotals ?? first.subjectTotal ?? {};
              const totalMax = Number(first.totalClasses ?? 0);
              const totalRow = ['', 'TOTAL NO. OF CLASSES', '', ...lastAttSubs.map(s => totalsMap[s] ?? 0), totalMax, totalMax, '100%'];
              const dataRows = lastAttRows.map((r, i) => {
                const pMap = r.subjectPresent ?? r.subjects ?? {};
                const tot = Number(r.totalClasses || 0);
                const att = Number(r.attendedClasses ?? r.totalPresent ?? 0);
                return [i + 1, r.rollNumber, r.fullName, ...lastAttSubs.map(s => pMap[s] ?? 0), att, tot, `${Number(r.percentage || 0)}%`];
              });
              downloadCsv([header, totalRow, ...dataRows], `${baseName}.csv`);
              em.innerHTML = '';
              toast(`Exported ${dataRows.length} student(s) across ${lastAttSubs.length} subject(s).`);
            };
          };
        }
        searchInp?.addEventListener('input', renderAttRows);
        try { await loadAtt(); } finally { hidePageSkeleton(); }
        if (location.search.includes('action=upload') && upModal) { upModal.classList.remove('hidden'); renderUploadTemplate(); }
      })();
    }

    // ==================== MARKS MANAGEMENT ====================
    if (path.includes('marks_management') || path.includes('faculty_mobile_marks')) {
      (async () => {
        const tbody = document.getElementById('marks-tbody');
        const searchInp = detachClone(document.getElementById('marks-search'));
        const selects = [...document.querySelectorAll('select')].map(detachClone);
        const yrSel = selects[0], semSel = selects[1], examSel = selects[2], sortSel = selects[3];
        let mYear = 'Second Year', mSem = 3, marksRows = [], subjectsMap = {};

        const getExamVal = (r, exam) => {
          if (exam === 'Mid-Term 2') return { val: r.mid2Marks, max: 30 };
          if (exam === 'Semester External') return { val: r.externalMarks, max: 100 };
          return { val: r.mid1Marks, max: 30 };
        };

        const renderMarksRows = () => {
          const exam = examSel?.value || 'Mid-Term 1';
          const sortMode = sortSel?.value || 'roll-asc';
          const byRoll = {};
          marksRows.forEach(m => {
            if (!byRoll[m.rollNumber]) byRoll[m.rollNumber] = { rollNumber: m.rollNumber, studentName: m.studentName, records: [], obt: 0, max: 0, hasExam: false };
            byRoll[m.rollNumber].records.push(m);
            const ev = getExamVal(m, exam);
            if (ev.val != null && ev.val !== '') {
              byRoll[m.rollNumber].obt += Number(ev.val);
              byRoll[m.rollNumber].max += Number(ev.max);
              byRoll[m.rollNumber].hasExam = true;
            }
          });
          const allList = Object.values(byRoll).filter(st => st.hasExam);
          allList.forEach(st => { st.pctVal = pct(st.obt, st.max); });

          const q = (searchInp?.value || '').trim().toLowerCase();
          const list = allList.filter(st => !q || `${st.rollNumber} ${st.studentName}`.toLowerCase().includes(q));
          if (sortMode === 'roll-desc') list.sort((a, b) => String(b.rollNumber || '').localeCompare(String(a.rollNumber || '')));
          else if (sortMode === 'name-asc') list.sort((a, b) => String(a.studentName || '').localeCompare(String(b.studentName || '')));
          else if (sortMode === 'pct-desc') list.sort((a, b) => b.pctVal - a.pctVal);
          else if (sortMode === 'pct-asc') list.sort((a, b) => a.pctVal - b.pctVal);
          else list.sort((a, b) => String(a.rollNumber || '').localeCompare(String(b.rollNumber || '')));

          let passCount = 0, sumPct = 0;
          allList.forEach(st => { sumPct += st.pctVal; if (st.pctVal >= 40) passCount++; });
          const avgScore = allList.length ? (sumPct / allList.length).toFixed(1) : '0.0';
          const setMk = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
          setMk('mk-kpi-total', allList.length);
          setMk('mk-kpi-avg', avgScore + '%');
          setMk('mk-kpi-pass', passCount);
          setMk('mk-kpi-fail', allList.length - passCount);
          setMk('mk-table-subtitle', `Showing ${exam} • ${mYear} • Semester ${mSem}`);

          if (tbody) {
            tbody.innerHTML = list.length ? list.map((st, i) => {
              const p = st.pctVal;
              return `<tr class="hover:bg-surface-subtle"><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 tabular-nums font-label">${esc(st.rollNumber)}</td><td class="px-4 py-3">${esc(st.studentName)}</td><td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(mYear)} • Sem ${mSem}</td><td class="px-4 py-3 tabular-nums">${st.max}</td><td class="px-4 py-3 tabular-nums font-label">${st.obt}</td><td class="px-4 py-3 tabular-nums font-label ${p >= 40 ? 'text-on-success-surface' : 'text-on-danger-surface'}">${p}%</td><td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${p >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${p >= 40 ? 'Pass' : 'Review'}</span></td><td class="px-4 py-3 text-right"><button type="button" data-mk-view="${esc(st.rollNumber)}" class="px-2.5 py-1 rounded border border-border text-label-sm">View</button></td></tr>`;
            }).join('') : `<tr><td colspan="9" class="px-4 py-8 text-center text-on-surface-variant">No ${esc(exam)} marks uploaded for this semester yet.</td></tr>`;
            tbody.querySelectorAll('[data-mk-view]').forEach(b => b.onclick = () => {
              const st = byRoll[b.dataset.mkView];
              if (st) openModal(`${st.studentName} (${st.rollNumber})`, `<div class="space-y-2">${st.records.map(r => `<div class="p-2.5 rounded bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-2"><span class="font-medium">${esc(r.subjectName)}</span><b class="tabular-nums text-body-sm">Mid1: ${r.mid1Marks ?? '—'} | Mid2: ${r.mid2Marks ?? '—'} | Int: ${r.internalMarks ?? '—'} | Ext: ${r.externalMarks ?? '—'} | Total: ${r.totalMarks ?? '—'} | Grade: ${esc(r.grade ?? '—')}</b></div>`).join('')}</div>`);
            });
          }
        };
        if (examSel) examSel.onchange = renderMarksRows;
        if (sortSel) sortSel.onchange = renderMarksRows;

        const loadMarks = async () => {
          try {
            [marksRows, subjectsMap] = await Promise.all([
              request(`/api/faculty/marks?academicYear=${encodeURIComponent(mYear)}&semester=${mSem}`),
              request('/api/faculty/subjects')
            ]);
            renderMarksRows();
          } catch (err) { toast(err.message, true); }
        };
        searchInp?.addEventListener('input', renderMarksRows);

        if (yrSel && semSel) {
          syncSemSelect(mYear, semSel, false);
          yrSel.onchange = () => { const ny = normYear(yrSel.value); mYear = ny === 'All Years' ? 'Second Year' : ny; syncSemSelect(mYear, semSel, false); mSem = Number(semSel.value); loadMarks(); };
          semSel.onchange = () => { mSem = Number(semSel.value); loadMarks(); };
        }

        const openBatchEntry = async () => {
          const students = await request(`/api/faculty/students?year=${encodeURIComponent(mYear)}`);
          const subs = subjectsMap[`${mYear}|${mSem}`] || ['Subject 1'];
          const m = openModal(`Add Student Marks — ${mYear} (Sem ${mSem})`, `
            <div style="display:grid;grid-template-columns:1fr 1fr 90px;gap:10px;margin-bottom:8px;">
              <label class="flex flex-col gap-1"><span class="text-label-sm">Subject</span><select id="dynMkSub" class="px-3 py-2 rounded border border-border">${subs.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Exam Type</span><select id="dynMkExam" class="px-3 py-2 rounded border border-border"><option value="MID1">Mid-Term 1</option><option value="MID2">Mid-Term 2</option><option value="EXTERNAL">Semester External</option></select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Max</span><input id="dynMkMax" type="number" value="30" class="px-3 py-2 rounded border border-border"></label>
            </div>
            <div class="max-h-72 overflow-y-auto border border-border rounded divide-y divide-border">
              ${students.filter(s => Number(s.semester) === Number(mSem)).map(s => `<div class="p-2 flex items-center justify-between gap-2"><span class="text-body-sm">${esc(s.rollNumber)} — ${esc(s.fullName)}</span><input type="number" min="0" max="100" data-mk-roll="${esc(s.rollNumber)}" data-mk-name="${esc(s.fullName)}" placeholder="Marks" class="w-24 px-2 py-1 rounded border border-border tabular-nums"></div>`).join('') || '<p class="p-4 text-body-sm text-on-surface-variant">No students in this semester.</p>'}
            </div>
            <button id="dynMkSave" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">Save Marks</button>`);
          const exSel = document.getElementById('dynMkExam');
          const mxInp = document.getElementById('dynMkMax');
          if (exSel && mxInp) exSel.onchange = () => { mxInp.value = exSel.value === 'EXTERNAL' ? '100' : '30'; };
          document.getElementById('dynMkSave').onclick = async (e) => {
            const sub = document.getElementById('dynMkSub').value;
            const examType = exSel?.value || 'MID1';
            const examLabel = exSel?.options[exSel.selectedIndex]?.text || examType;
            const max = Number(mxInp?.value || 30);
            const filled = [...m.querySelectorAll('[data-mk-roll]')].filter(i => i.value !== '');
            if (!filled.length) { toast('Enter at least one mark.', true); return; }
            const batch = filled.map(i => {
              const val = Number(i.value);
              const payload = { rollNumber: i.dataset.mkRoll, academicYear: mYear, semester: mSem, subjectName: sub, maxMarks: max };
              if (examType === 'MID2') payload.mid2Marks = val;
              else if (examType === 'INTERNAL') payload.internalMarks = val;
              else if (examType === 'EXTERNAL') payload.externalMarks = val;
              else payload.mid1Marks = val;
              return payload;
            });
            await withButtonLoading(e.currentTarget, async () => {
              try {
                const res = await request('/api/faculty/marks/batch', { method: 'POST', body: JSON.stringify(batch) });
                m.innerHTML = '';
                if (location.search.includes('action=upload')) history.replaceState(null, '', 'code.html');
                await loadMarks();
                const im = openModal('Marks Added Successfully', `
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
                    <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Academic Year:</strong><br>${esc(mYear)} • Sem ${mSem}</div>
                    <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Exam Type:</strong><br>${esc(examLabel)}</div>
                    <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Subject:</strong><br>${esc(sub)}</div>
                    <div style="padding:8px 10px;border-radius:8px;background:#F0FDF4;color:#166534;"><strong>Saved Records:</strong><br>${res.saved} student(s) (Max ${max})</div>
                  </div>
                  <div style="max-height:170px;overflow-y:auto;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;font-size:12px;">
                    ${filled.map(i => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #F1F5F9;"><span>${esc(i.dataset.mkRoll)} — ${esc(i.dataset.mkName || '')}</span><strong>${esc(i.value)} / ${max}</strong></div>`).join('')}
                  </div>
                  <button type="button" id="mkAddInfoOk" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">Done</button>`);
                document.getElementById('mkAddInfoOk').onclick = () => { im.innerHTML = ''; };
              } catch (err) { toast(err.message, true); }
            }, 'Saving...');
          };
        };

        const mkModal = document.getElementById('upload-marks-modal');
        const mkAcadSem = document.getElementById('mk-up-acad-sem');
        const mkExam = document.getElementById('mk-up-exam');
        const mkMaxInp = document.getElementById('mk-up-max');
        const mkFile = document.getElementById('mk-up-file-input');
        const mkFileLbl = document.getElementById('mk-up-file-label');
        const mkDrop = document.getElementById('mk-up-drop-zone');

        const renderMarksTemplate = async () => {
          if (!mkAcadSem) return;
          try { if (!Object.keys(subjectsMap || {}).length) subjectsMap = await request('/api/faculty/subjects'); } catch {}
          const [yName, sNum] = (mkAcadSem.value || 'Second Year|3').split('|');
          const subs = subjectsMap?.[`${yName}|${sNum}`] || [];
          const maxEach = Number(mkMaxInp?.value || 30);
          const tplLbl = document.getElementById('mk-up-tpl-label');
          const headEl = document.getElementById('mk-up-tpl-head');
          const bodyEl = document.getElementById('mk-up-tpl-body');
          if (tplLbl) tplLbl.textContent = `${yName} • Sem ${sNum} (${subs.length} subject${subs.length === 1 ? '' : 's'})`;
          const cols = ['S.NO', 'Admission No.', 'NAME OF THE STUDENT', ...subs, 'TOTAL', '%'];
          if (headEl) headEl.innerHTML = `<tr>${cols.map(c => `<th class="px-2.5 py-2 font-label text-on-surface whitespace-nowrap">${esc(c)}</th>`).join('')}</tr>`;
          if (bodyEl) {
            bodyEl.innerHTML = subs.length
              ? `<tr class="bg-primary-surface/40 font-label text-on-surface"><td colspan="3" class="px-2.5 py-2 whitespace-nowrap">MAXIMUM MARKS</td>${subs.map(() => `<td class="px-2.5 py-2">${maxEach}</td>`).join('')}<td class="px-2.5 py-2">${subs.length * maxEach}</td><td class="px-2.5 py-2">100</td></tr>`
              : `<tr><td colspan="5" class="px-3 py-4 text-center text-on-surface-variant">No subjects configured for ${esc(yName)} Sem ${esc(sNum)}. Add subjects first.</td></tr>`;
          }
        };

        if (mkExam && mkMaxInp) {
          mkExam.onchange = () => { mkMaxInp.value = mkExam.value === 'EXTERNAL' ? '100' : '30'; renderMarksTemplate(); };
          mkMaxInp.oninput = renderMarksTemplate;
        }
        if (mkAcadSem) mkAcadSem.onchange = renderMarksTemplate;
        document.getElementById('mk-up-dl-tpl')?.addEventListener('click', () => {
          const [yName, sNum] = (mkAcadSem?.value || 'Second Year|3').split('|');
          const subs = subjectsMap?.[`${yName}|${sNum}`] || [];
          const maxEach = Number(mkMaxInp?.value || 30);
          const header = ['S.NO', 'Admission No.', 'NAME OF THE STUDENT', ...subs, 'TOTAL', '%'];
          const maxRow = ['', 'MAXIMUM MARKS', '', ...subs.map(() => maxEach), subs.length * maxEach, 100];
          downloadCsv([header, maxRow], `Marks_Template_${yName.replace(/\s+/g, '_')}_Sem${sNum}_${mkExam?.value || 'MID1'}.csv`);
        });
        if (mkFile && mkFileLbl) {
          mkFile.onchange = () => { if (mkFile.files[0]) mkFileLbl.innerHTML = `Selected File: <strong class="text-primary">${esc(mkFile.files[0].name)}</strong>`; };
        }
        if (mkDrop && mkFile) {
          mkDrop.ondragover = (e) => { e.preventDefault(); mkDrop.classList.add('border-primary'); };
          mkDrop.ondragleave = () => mkDrop.classList.remove('border-primary');
          mkDrop.ondrop = (e) => {
            e.preventDefault();
            mkDrop.classList.remove('border-primary');
            if (e.dataTransfer.files.length) {
              mkFile.files = e.dataTransfer.files;
              if (mkFileLbl) mkFileLbl.innerHTML = `Selected File: <strong class="text-primary">${esc(e.dataTransfer.files[0].name)}</strong>`;
            }
          };
        }

        const openMarksUpload = () => {
          if (mkModal) {
            if (mkAcadSem) mkAcadSem.value = `${mYear}|${mSem}`;
            mkModal.classList.remove('hidden');
            renderMarksTemplate();
          } else {
            openBatchEntry();
          }
        };
        const closeMkModal = () => mkModal?.classList.add('hidden');
        document.getElementById('close-upload-marks')?.addEventListener('click', closeMkModal);
        document.getElementById('cancel-upload-marks')?.addEventListener('click', closeMkModal);

        const upMkBtn = detachClone(document.getElementById('btn-open-upload-marks'));
        if (upMkBtn) upMkBtn.onclick = openMarksUpload;
        const confirmMkBtn = detachClone(document.getElementById('confirm-upload-marks'));
        if (confirmMkBtn) {
          confirmMkBtn.onclick = async () => {
            const f = mkFile?.files?.[0];
            if (!f) { toast('Choose an Excel or CSV marks file first.', true); return; }
            const [yName, sNum] = (mkAcadSem?.value || `${mYear}|${mSem}`).split('|');
            const fd = new FormData();
            fd.append('file', f);
            fd.append('academicYear', yName || mYear);
            fd.append('semester', sNum || String(mSem));
            fd.append('examType', mkExam?.value || 'MID1');
            await withButtonLoading(confirmMkBtn, async () => {
              try {
                const res = await request('/api/faculty/marks/bulk-import', { method: 'POST', body: fd });
                closeMkModal();
                mYear = yName || mYear;
                mSem = Number(sNum || mSem);
                if (yrSel) yrSel.value = mYear;
                if (semSel) { syncSemSelect(mYear, semSel, false); semSel.value = String(mSem); }
                if (location.search.includes('action=upload')) history.replaceState(null, '', 'code.html');
                await loadMarks();
                const um = openModal('Marks Upload Summary', `
                  <div style="padding:10px 12px;border-radius:8px;background:#F1F5F9;font-size:13px;">
                    <div><strong>File:</strong> ${esc(f.name)}</div>
                    <div><strong>Target:</strong> ${esc(mYear)} • Semester ${mSem} • ${esc(mkExam?.options[mkExam.selectedIndex]?.text || mkExam?.value || 'MID1')}</div>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
                    <div style="padding:10px;border-radius:8px;background:#F0FDF4;color:#166534;"><div style="font-size:20px;font-weight:700;">${res.updated ?? 0}</div><div style="font-size:11px;">Students Updated</div></div>
                    <div style="padding:10px;border-radius:8px;background:#EFF6FF;color:#1D4ED8;"><div style="font-size:20px;font-weight:700;">${res.recordsSaved ?? 0}</div><div style="font-size:11px;">Records Saved</div></div>
                    <div style="padding:10px;border-radius:8px;background:${(res.unmatched ?? 0) > 0 ? '#FEF2F2;color:#991B1B;' : '#F8FAFC;color:#475569;'}"><div style="font-size:20px;font-weight:700;">${res.unmatched ?? 0}</div><div style="font-size:11px;">Unmatched</div></div>
                  </div>
                  <p class="font-body text-body-sm text-on-surface-variant">The marks table has been refreshed with the imported records.</p>
                  <button type="button" id="mkUpInfoOk" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">OK</button>`);
                document.getElementById('mkUpInfoOk').onclick = () => { um.innerHTML = ''; };
              } catch (err) { toast(err.message, true); }
            }, 'Importing...');
          };
        }
        const expMkBtn = detachClone(document.getElementById('btn-export-marks') || [...document.querySelectorAll('button')].find(b => /Export Excel/i.test(b.textContent)));
        if (expMkBtn) {
          expMkBtn.onclick = () => {
            if (!marksRows.length) {
              const nm = openModal('No Marks to Export', `
                <p class="font-body text-body-sm text-on-surface">No marks are uploaded yet for <strong>${esc(mYear)} • Semester ${mSem}</strong> (${esc(examSel?.value || 'All Exams')}).</p>
                <p class="font-body text-body-sm text-on-surface-variant">Upload marks for this semester first, then click <strong>Export Excel</strong> again.</p>
                <button type="button" id="mkExpNoOk" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">OK</button>`);
              document.getElementById('mkExpNoOk').onclick = () => { nm.innerHTML = ''; };
              return;
            }
            const subList = [...new Set([...(subjectsMap[`${mYear}|${mSem}`] || []), ...marksRows.map(r => r.subjectName)].filter(Boolean))];
            const maxBySubj = {};
            const byRoll = {};
            marksRows.forEach(r => {
              if (!byRoll[r.rollNumber]) byRoll[r.rollNumber] = { rollNumber: r.rollNumber, studentName: r.studentName, bySubj: {} };
              byRoll[r.rollNumber].bySubj[r.subjectName] = r;
              if (maxBySubj[r.subjectName] == null && r.maxMarks != null) maxBySubj[r.subjectName] = Number(r.maxMarks);
            });
            const totalMaxAll = subList.reduce((a, s) => a + Number(maxBySubj[s] ?? 30), 0);
            const header = ['S.No', 'Roll Number', 'Student Name', ...subList, 'Total Obtained', 'Total Max', 'Percentage'];
            const maxRow = ['', 'MAXIMUM MARKS', '', ...subList.map(s => maxBySubj[s] ?? 30), totalMaxAll, totalMaxAll, '100%'];
            const rows = Object.values(byRoll).map((st, idx) => {
              let obt = 0, max = 0;
              const vals = subList.map(s => {
                const rec = st.bySubj[s];
                if (!rec) return '';
                const v = Number(rec.totalMarks ?? rec.mid1Marks ?? 0);
                const mx = Number(rec.maxMarks ?? maxBySubj[s] ?? 30);
                obt += v; max += mx;
                return v;
              });
              return [idx + 1, st.rollNumber, st.studentName, ...vals, obt, max, max ? pct(obt, max) + '%' : '0%'];
            });
            const fname = `Marks_${mYear.replace(/\s+/g, '_')}_Sem${mSem}.csv`;
            const exm = openModal('Export Marks Information', `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
                <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Academic Year:</strong><br>${esc(mYear)} • Semester ${mSem}</div>
                <div style="padding:8px 10px;border-radius:8px;background:#F1F5F9;"><strong>Exam View:</strong><br>${esc(examSel?.value || 'All')}</div>
                <div style="padding:8px 10px;border-radius:8px;background:#EFF6FF;color:#1D4ED8;"><strong>Students:</strong><br>${rows.length} student(s)</div>
                <div style="padding:8px 10px;border-radius:8px;background:#EFF6FF;color:#1D4ED8;"><strong>Subjects Included:</strong><br>${subList.length} subject(s)</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#F8FAFC;border:1px solid #E2E8F0;font-size:12px;color:#334155;">
                <strong>Subjects:</strong> ${esc(subList.join(', '))}
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#F8FAFC;border:1px solid #E2E8F0;font-size:12px;color:#475569;">
                <strong>File:</strong> <code>${esc(fname)}</code><br>
                <strong>Columns:</strong> S.No, Roll Number, Student Name, each subject mark, Total Obtained, Total Max, Percentage
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" id="mkExpConfirm" class="flex-1 py-2.5 rounded bg-primary text-on-primary font-label text-label-md">Download CSV</button>
                <button type="button" id="mkExpCancel" class="px-4 py-2.5 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle">Cancel</button>
              </div>`);
            document.getElementById('mkExpCancel').onclick = () => { exm.innerHTML = ''; };
            document.getElementById('mkExpConfirm').onclick = () => {
              downloadCsv([header, maxRow, ...rows], fname);
              exm.innerHTML = '';
              toast(`Exported ${rows.length} student(s) across ${subList.length} subject(s).`);
            };
          };
        }
        try { await loadMarks(); } finally { hidePageSkeleton(); }
        if (location.search.includes('action=upload')) openMarksUpload();
      })();
    }

    // ==================== REPORTS & ANALYTICS ====================
    if (path.includes('reports_analytics')) {
      (async () => {
        try {
          const [students, subMap] = await Promise.all([request('/api/faculty/students'), request('/api/faculty/subjects')]);
          const yrSel = detachClone(document.getElementById('rep-tbl-year'));
          const semSel = detachClone(document.getElementById('rep-tbl-sem'));
          const examTblSel = detachClone(document.getElementById('rep-tbl-exam'));
          const attStatusSel = detachClone(document.getElementById('rep-att-status'));
          const monthSel = null, subSel = null;
          if (examTblSel) examTblSel.onchange = () => renderReport();
          if (attStatusSel) attStatusSel.onchange = () => renderReport();
          const tabBtns = [...document.querySelectorAll('button')].filter(b => /Reports$/i.test(b.textContent.trim()));
          let activeTab = 'Student Reports', exportRows = [];

          const syncReportSubjects = () => {
            if (!subSel) return;
            const prev = subSel.value;
            const yr = yrSel?.value || 'All Years', sem = semSel?.value || 'all';
            const list = [...new Set(Object.entries(subMap).flatMap(([k, arr]) => {
              const [y, n] = k.split('|');
              if ((yr !== 'All Years' && y !== yr) || (sem !== 'all' && Number(n) !== Number(sem))) return [];
              return arr;
            }))];
            subSel.innerHTML = '<option value="all">All Subjects</option>' + list.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
            subSel.value = list.includes(prev) ? prev : 'all';
          };

          const renderReport = async () => {
            const subFiltersEl = document.getElementById('rep-sub-filters');
            const examEl = document.getElementById('rep-tbl-exam');
            if (subFiltersEl) {
              const showYrSem = activeTab === 'Subject-wise Reports' || activeTab === 'Attendance Reports';
              subFiltersEl.hidden = !showYrSem;
              subFiltersEl.style.display = showYrSem ? 'flex' : 'none';
            }
            if (examEl) {
              const showExam = activeTab === 'Subject-wise Reports';
              examEl.hidden = !showExam;
              examEl.style.display = showExam ? '' : 'none';
            }
            const attFiltersEl = document.getElementById('rep-att-filters');
            if (attFiltersEl) {
              const showAtt = activeTab === 'Attendance Reports';
              attFiltersEl.hidden = !showAtt;
              attFiltersEl.style.display = showAtt ? 'flex' : 'none';
            }
            const useTblFilters = activeTab === 'Subject-wise Reports' || activeTab === 'Attendance Reports';
            const yr = (useTblFilters ? document.getElementById('rep-tbl-year')?.value : yrSel?.value) || 'All Years';
            const sem = (useTblFilters ? document.getElementById('rep-tbl-sem')?.value : semSel?.value) || 'all';
            const selSub = subSel?.value || 'all';
            const filtered = students.filter(s => (yr === 'All Years' || s.academicYear === yr) && (sem === 'all' || Number(s.semester) === Number(sem)));
            const thead = document.getElementById('rep-table-head'), tbody = document.getElementById('rep-table-body');
            const titleEl = document.getElementById('rep-table-title'), countEl = document.getElementById('rep-table-count');
            if (titleEl) titleEl.textContent = activeTab;

            // Update Top 3 Analytics Cards from live DB
            const y2 = students.filter(s => s.academicYear === 'Second Year').length;
            const y3 = students.filter(s => s.academicYear === 'Third Year').length;
            const y4 = students.filter(s => s.academicYear === 'Final Year').length;
            const maxY = Math.max(y2, y3, y4, 1);
            const setR = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            setR('rep-cnt-y2', y2); setR('rep-cnt-y3', y3); setR('rep-cnt-y4', y4);
            const b2 = document.getElementById('rep-bar-y2'); if (b2) b2.style.width = Math.round((y2 / maxY) * 100) + '%';
            const b3 = document.getElementById('rep-bar-y3'); if (b3) b3.style.width = Math.round((y3 / maxY) * 100) + '%';
            const b4 = document.getElementById('rep-bar-y4'); if (b4) b4.style.width = Math.round((y4 / maxY) * 100) + '%';
            // Year-wise Attendance Distribution (all 3 years — only count students with uploaded attendance)
            const setAttYearRow = (tag, yearName) => {
              const list = students.filter(s => s.academicYear === yearName && Number(s.overallAttendancePercentage || 0) > 0);
              const el = list.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
              const rk = Math.max(0, list.length - el);
              const ePct = list.length ? Math.round((el / list.length) * 100) : 0;
              const rPct = list.length ? (100 - ePct) : 0;
              setR(`rep-att-${tag}-elig`, el);
              setR(`rep-att-${tag}-risk`, rk);
              const ae = document.getElementById(`rep-att-${tag}-bar-elig`); if (ae) ae.style.width = ePct + '%';
              const ar = document.getElementById(`rep-att-${tag}-bar-risk`); if (ar) ar.style.width = rPct + '%';
            };
            setAttYearRow('y2', 'Second Year');
            setAttYearRow('y3', 'Third Year');
            setAttYearRow('y4', 'Final Year');

            const allPairs = YEARS.flatMap(y => SEMS[y].map(n => [y, n]));
            const allMksChunks = await Promise.all(allPairs.map(([y, n]) =>
              request(`/api/faculty/marks?academicYear=${encodeURIComponent(y)}&semester=${n}`).catch(() => [])
            ));
            const allMksFlat = allMksChunks.flat();
            let mks = allMksFlat.filter(m =>
              (yr === 'All Years' || m.academicYear === yr) &&
              (sem === 'all' || Number(m.semester) === Number(sem)) &&
              (selSub === 'all' || m.subjectName === selSub)
            );
            const setMkYearRow = (tag, yearName) => {
              const yMks = allMksFlat.filter(m => m.academicYear === yearName && (selSub === 'all' || m.subjectName === selSub));
              const byStu = {};
              yMks.forEach(m => {
                if (!byStu[m.rollNumber]) byStu[m.rollNumber] = { obt: 0, max: 0 };
                byStu[m.rollNumber].obt += Number(m.totalMarks || m.mid1Marks || 0);
                byStu[m.rollNumber].max += Number(m.maxMarks || 30);
              });
              const list = Object.values(byStu);
              const pCnt = list.filter(st => pct(st.obt, st.max) >= 40).length;
              const fCnt = Math.max(0, list.length - pCnt);
              const pPct = list.length ? Math.round((pCnt / list.length) * 100) : 0;
              const fPct = list.length ? (100 - pPct) : 0;
              setR(`rep-mk-${tag}-pass`, pCnt);
              setR(`rep-mk-${tag}-fail`, fCnt);
              const mp = document.getElementById(`rep-mk-${tag}-bar-pass`); if (mp) mp.style.width = pPct + '%';
              const mf = document.getElementById(`rep-mk-${tag}-bar-fail`); if (mf) mf.style.width = fPct + '%';
            };
            setMkYearRow('y2', 'Second Year');
            setMkYearRow('y3', 'Third Year');
            setMkYearRow('y4', 'Final Year');

            const mkByStu = {};
            mks.forEach(m => {
              if (!mkByStu[m.rollNumber]) mkByStu[m.rollNumber] = { obt: 0, max: 0 };
              mkByStu[m.rollNumber].obt += Number(m.totalMarks || m.mid1Marks || 0);
              mkByStu[m.rollNumber].max += Number(m.maxMarks || 30);
            });
            const stuMks = Object.values(mkByStu);
            const mkAvg = stuMks.length ? (stuMks.reduce((a, st) => a + pct(st.obt, st.max), 0) / stuMks.length).toFixed(1) : '0.0';
            setR('rep-mk-avg', mkAvg + '%');

            let cols = [], rows = [];
            if (activeTab === 'Student Reports' || activeTab === 'Attendance Reports' || activeTab === 'At-Risk Students Reports') {
              let list = activeTab === 'At-Risk Students Reports'
                ? filtered.filter(s => { const p = Number(s.overallAttendancePercentage || 0); return p > 0 && p < 75; })
                : filtered;
              if (activeTab === 'Attendance Reports') {
                const stFilter = document.getElementById('rep-att-status')?.value || 'all';
                if (stFilter === 'eligible') list = list.filter(s => Number(s.overallAttendancePercentage || 0) >= 75);
                else if (stFilter === 'not-eligible') list = list.filter(s => { const p = Number(s.overallAttendancePercentage || 0); return p > 0 && p < 75; });
              }
              cols = ['Roll Number', 'Student Name', 'Academic Year', 'Semester', 'Attendance %', 'Status'];
              rows = list.map(s => {
                const p = Number(s.overallAttendancePercentage || 0);
                return [s.rollNumber, s.fullName, s.academicYear, `Semester ${s.semester}`, p > 0 ? `${p}%` : '—', p <= 0 ? 'Pending' : (p >= 75 ? 'Eligible' : 'Not Eligible')];
              });
            } else if (activeTab === 'Semester-wise Reports') {
              cols = ['Academic Year', 'Semester', 'Students', 'Top Student', 'Top Score %', 'Lowest Student', 'Lowest Score %'];
              rows = YEARS.flatMap(y => SEMS[y].map(n => {
                const l = students.filter(s => s.academicYear === y && Number(s.semester) === n);
                const sMks = allMksFlat.filter(m => m.academicYear === y && Number(m.semester) === n);
                const byStu = {};
                sMks.forEach(m => {
                  if (!byStu[m.rollNumber]) byStu[m.rollNumber] = { name: m.studentName, roll: m.rollNumber, obt: 0, max: 0 };
                  byStu[m.rollNumber].obt += Number(m.totalMarks ?? m.mid1Marks ?? 0);
                  byStu[m.rollNumber].max += Number(m.maxMarks || 30);
                });
                const ranked = Object.values(byStu)
                  .map(st => ({ label: `${st.name} (${st.roll})`, p: pct(st.obt, st.max) }))
                  .sort((a, b) => b.p - a.p);
                const top = ranked.length ? ranked[0] : null;
                const low = ranked.length ? ranked[ranked.length - 1] : null;
                return [y, `Semester ${n}`, l.length, top ? top.label : '—', top ? top.p + '%' : '—', low ? low.label : '—', low ? low.p + '%' : '—'];
              }));
            } else if (activeTab === 'Subject-wise Reports') {
              const repExam = document.getElementById('rep-tbl-exam')?.value || 'all';
              const getSubScore = (m) => {
                if (repExam === 'MID1') return { val: m.mid1Marks, max: 30 };
                if (repExam === 'MID2') return { val: m.mid2Marks, max: 30 };
                if (repExam === 'INTERNAL') return { val: m.internalMarks, max: 30 };
                if (repExam === 'EXTERNAL') return { val: m.externalMarks, max: 100 };
                return { val: m.totalMarks ?? m.mid1Marks, max: Number(m.maxMarks || 30) };
              };
              cols = ['Academic Year', 'Semester', 'Subject', 'Students', 'Passed (≥ 40%)', 'Failed (< 40%)', 'Pass %', 'Avg Score %', 'Highest', 'Lowest'];
              rows = Object.entries(subMap).flatMap(([k, list]) => {
                const [y, n] = k.split('|');
                if ((yr !== 'All Years' && y !== yr) || (sem !== 'all' && Number(n) !== Number(sem))) return [];
                return list.filter(sub => selSub === 'all' || sub === selSub).map(sub => {
                  const sMks = allMksFlat
                    .filter(m => m.academicYear === y && Number(m.semester) === Number(n) && m.subjectName === sub)
                    .map(m => getSubScore(m))
                    .filter(x => x.val != null && x.val !== '');
                  const scores = sMks.map(x => Number(x.val));
                  const pcts = sMks.map(x => pct(Number(x.val), x.max));
                  const passCnt = pcts.filter(p => p >= 40).length;
                  const failCnt = Math.max(0, sMks.length - passCnt);
                  const passPct = sMks.length ? ((passCnt / sMks.length) * 100).toFixed(1) + '%' : '—';
                  const avgPct = pcts.length ? (pcts.reduce((a, b) => a + b, 0) / pcts.length).toFixed(1) + '%' : '—';
                  const high = scores.length ? Math.max(...scores) : '—';
                  const low = scores.length ? Math.min(...scores) : '—';
                  return [y, `Semester ${n}`, sub, sMks.length, passCnt, failCnt, passPct, avgPct, high, low];
                });
              });
            } else if (activeTab === 'Marks Reports') {
              const gradeFor = (val, max) => {
                if (val == null || val === '') return '—';
                const p = (Number(val) / max) * 100;
                return p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 50 ? 'B' : p >= 40 ? 'C' : 'F';
              };
              cols = ['Roll Number', 'Student Name', 'Subject', 'Mid-1 Total', 'Mid-1 Grade', 'Mid-2 Total', 'Mid-2 Grade', 'External Total', 'External Grade'];
              rows = mks.map(m => [
                m.rollNumber,
                m.studentName,
                m.subjectName,
                m.mid1Marks ?? '—', gradeFor(m.mid1Marks, 30),
                m.mid2Marks ?? '—', gradeFor(m.mid2Marks, 30),
                m.externalMarks ?? '—', gradeFor(m.externalMarks, 100)
              ]);
            }

            exportRows = [cols, ...rows];
            if (countEl) countEl.textContent = `${rows.length} record(s)`;
            if (thead) thead.innerHTML = `<tr>${cols.map(c => `<th class="px-4 py-3 font-label text-label-md text-on-surface">${esc(c)}</th>`).join('')}</tr>`;
            if (tbody) tbody.innerHTML = rows.length ? rows.map(r => `<tr class="hover:bg-surface-subtle">${r.map(c => `<td class="px-4 py-3 text-body-sm">${esc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" class="px-4 py-8 text-center text-on-surface-variant">No data for this selection.</td></tr>`;
          };

          tabBtns.forEach(b => {
            const nb = detachClone(b);
            nb.onclick = () => {
              activeTab = nb.textContent.trim();
              tabBtns.forEach(x => x.classList.remove('bg-primary', 'text-on-primary'));
              document.querySelectorAll('button').forEach(x => { if (/Reports$/i.test(x.textContent.trim())) x.className = x.textContent.trim() === activeTab ? 'px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap' : 'px-4 py-2 rounded-full border border-border bg-surface text-on-surface font-label text-label-sm hover:bg-surface-subtle whitespace-nowrap'; });
              renderReport();
            };
          });
          if (yrSel && semSel) {
            syncSemSelect(normYear(yrSel.value), semSel, true);
            syncReportSubjects();
            yrSel.onchange = () => { syncSemSelect(normYear(yrSel.value), semSel, true); syncReportSubjects(); renderReport(); };
            semSel.onchange = () => { syncReportSubjects(); renderReport(); };
          }
          if (subSel) subSel.onchange = renderReport;
          if (monthSel) monthSel.onchange = renderReport;
          document.getElementById('rep-tbl-exam')?.addEventListener('change', renderReport);
          document.getElementById('rep-att-status')?.addEventListener('change', renderReport);
          const dlBtn = [...document.querySelectorAll('button')].find(b => /Download.*Report/i.test(b.textContent));
          if (dlBtn) dlBtn.onclick = () => downloadCsv(exportRows, `${activeTab.replace(/\s+/g, '_')}.csv`);
          await renderReport();
        } catch (err) { toast(err.message, true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== FACULTY SETTINGS ====================
    if (path.includes('faculty_settings') || path.includes('faculty_mobile_settings')) {
      const confBtn = [...document.querySelectorAll('button')].find(b => /Confirm Permanent Delete/i.test(b.textContent));
      if (confBtn) {
        const nBtn = detachClone(confBtn); nBtn.removeAttribute('onclick');
        nBtn.onclick = async () => {
          await withButtonLoading(nBtn, async () => {
            try {
              const res = await request('/api/faculty/students/final-year', { method: 'DELETE' });
              const pm = document.getElementById('purge-modal'); if (pm) pm.hidden = true;
              toast(`Deleted ${res.deletedStudents ?? 0} Final Year student(s).`);
            } catch (err) { toast(err.message, true); }
          }, 'Deleting...');
        };
      }
    }

    // ==================== STUDENT PORTAL ====================
    if (user.role === 'STUDENT') {
      const applyTopUser = (name, roll, hasPhoto, photoUrl) => {
        const displayName = (name && String(name).trim()) ? String(name).trim() : (roll || user.userId || 'Student');
        const displayRoll = roll || user.userId || '';
        const init = initials(displayName);
        document.querySelectorAll('header div.flex-col').forEach((box) => {
          const spans = box.querySelectorAll('span');
          if (spans.length >= 2) { spans[0].textContent = displayName; spans[1].textContent = displayRoll; }
        });
        document.querySelectorAll('header div.rounded-full.bg-teal, header button.rounded-full').forEach((av) => {
          if (!av.querySelector('img')) av.textContent = init;
          if (hasPhoto && photoUrl) loadProtectedPhoto(photoUrl, av, init);
        });
        document.querySelectorAll('span, p, h1').forEach((el) => {
          const t = el.textContent.trim();
          if (t === 'Ananya Reddy' || t === 'Student') el.textContent = displayName;
          if (t === '23MT1A3201') el.textContent = displayRoll;
          if (t === 'Welcome, Ananya Reddy') el.textContent = `Welcome, ${displayName}`;
          if ((t === 'AR' || t === 'ST') && !el.querySelector('img')) {
            el.textContent = init;
            if (hasPhoto && photoUrl) loadProtectedPhoto(photoUrl, el, init);
          }
        });
      };

      // Immediately populate from logged-in session user so no placeholder ever shows
      applyTopUser(user.fullName, user.userId, user.hasPhoto, user.photoUrl);

      (async () => {
        try {
          const [pRes, attRes, mksRes] = await Promise.allSettled([
            request('/api/student/profile'),
            request('/api/student/attendance'),
            request('/api/student/marks')
          ]);
          const p = pRes.status === 'fulfilled' ? pRes.value : { fullName: user.fullName || user.userId, rollNumber: user.userId, academicYear: '', semester: '' };
          const rawAtt = attRes.status === 'fulfilled' ? (attRes.value || []) : [];
          const att = rawAtt.map(m => {
            const yr = m.year ?? m.yearNum ?? '';
            const mo = m.month ?? m.monthNum ?? 1;
            const mName = m.monthName || MONTHS[Number(mo) - 1] || '';
            const tot = Number(m.totalClasses || 0);
            const pres = Number(m.attendedClasses ?? m.totalPresent ?? 0);
            const entries = (m.entries || []).map(en => {
              const et = Number(en.totalClasses || 0);
              const ep = Number(en.attendedClasses ?? en.presentClasses ?? 0);
              return { ...en, totalClasses: et, attendedClasses: ep, presentClasses: ep, percentage: en.percentage != null ? Number(en.percentage) : pct(ep, et) };
            });
            return { ...m, year: yr, month: mo, monthName: mName, totalClasses: tot, attendedClasses: pres, totalPresent: pres, percentage: m.percentage != null ? Number(m.percentage) : pct(pres, tot), entries };
          });
          const mks = mksRes.status === 'fulfilled' ? (mksRes.value || []) : [];
          if (pRes.status === 'fulfilled') {
            window.SM.setSession(token, { ...user, fullName: p.fullName, hasPhoto: p.hasPhoto, photoUrl: p.photoUrl }, false);
          }
          applyTopUser(p.fullName, p.rollNumber, p.hasPhoto || user.hasPhoto, p.photoUrl || user.photoUrl);

          // Student Dashboard live data
          if (path.includes('student_dashboard') || path.includes('student_mobile_dashboard')) {
            const totalConducted = att.reduce((a, m) => a + Number(m.totalClasses || 0), 0);
            const totalAttended = att.reduce((a, m) => a + Number(m.attendedClasses || 0), 0);
            const overallPct = pct(totalAttended, totalConducted);
            const absent = Math.max(0, totalConducted - totalAttended);
            const latest = att.length ? att[att.length - 1] : null;

            const setById = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setById('stu-welcome', `Welcome, ${p.fullName}`);
            setById('stu-meta', `Roll Number: ${p.rollNumber} • ${p.academicYear} • Semester ${p.semester} • CSE – Data Science`);
            setById('stu-updated-month', latest ? `Updated Month: ${latest.monthName} ${latest.year}` : 'Updated Month: No records yet');
            setById('stu-elig-text', !totalConducted ? 'Attendance Pending' : (overallPct >= 75 ? `Eligible for Examinations (${overallPct}%)` : `Below 75% Requirement (${overallPct}%)`));
            const eligPill = document.getElementById('stu-elig-pill');
            if (eligPill) {
              eligPill.className = `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-md ${!totalConducted ? 'bg-primary-surface text-on-primary-surface' : (overallPct >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
            }
            setById('stu-kpi-pct', totalConducted ? overallPct + '%' : '—');
            setById('stu-kpi-status', !totalConducted ? 'Pending' : (overallPct >= 75 ? 'Eligible' : 'At Risk'));
            const kpiStatus = document.getElementById('stu-kpi-status');
            if (kpiStatus) kpiStatus.className = `px-2 py-0.5 rounded-full font-label text-label-sm ${!totalConducted ? 'bg-primary-surface text-on-primary-surface' : (overallPct >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
            setById('stu-kpi-total', totalConducted);
            setById('stu-kpi-month-lbl', `${att.length} Month(s)`);
            setById('stu-kpi-present', totalAttended);
            setById('stu-kpi-absent', absent);

            // Low Attendance Subjects (< 75%)
            const lowHeading = [...document.querySelectorAll('h2')].find(h => /Low Attendance/i.test(h.textContent));
            const lowCard = lowHeading?.closest('div.bg-surface, section');
            const lowGrid = lowCard?.querySelector('.grid');
            if (lowGrid) {
              const entries = latest?.entries || [];
              const lowList = entries.filter(en => Number(en.totalClasses || 0) > 0 && Number(en.percentage || 0) < 75);
              lowGrid.innerHTML = lowList.length ? lowList.map(en => `
                <div class="p-gutter-md rounded-lg border border-danger bg-danger-surface/20 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2"><span class="font-title text-title-sm text-on-surface">${esc(en.subjectName)}</span><span class="px-2 py-0.5 rounded-full bg-danger-surface text-on-danger-surface font-label text-label-sm tabular-nums">${en.percentage}%</span></div>
                  <div class="w-full h-2 rounded-full bg-surface-subtle overflow-hidden"><div class="h-full bg-danger rounded-full" style="width:${en.percentage}%"></div></div>
                  <div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm text-on-danger-surface tabular-nums">${en.attendedClasses} / ${en.totalClasses} classes</span><span class="font-label text-label-sm text-on-danger-surface">At Risk</span></div>
                </div>`).join('') : '<p class="text-body-sm text-on-surface-variant col-span-2">No low-attendance subjects right now.</p>';
            }

            // Marks Overview
            const mkHeading = [...document.querySelectorAll('h2')].find(h => /Marks Overview/i.test(h.textContent));
            const mkCard = mkHeading?.closest('div.bg-surface, section');
            const mkListBox = mkCard?.querySelector('.divide-y');
            const mkSub = mkHeading?.nextElementSibling;
            if (mkSub) mkSub.textContent = `Semester ${p.semester} • ${mks.length} subject(s) published`;
            if (mkListBox) {
              mkListBox.innerHTML = mks.length ? mks.slice(0, 4).map(m => `<div class="py-2.5 flex items-center justify-between gap-3"><span class="font-body text-body-md text-on-surface">${esc(m.subjectName)}</span><span class="font-label text-label-md text-on-surface tabular-nums shrink-0">${m.totalMarks ?? m.mid1Marks ?? 0} / ${m.maxMarks || 30}</span></div>`).join('') : '<p class="py-4 text-body-sm text-on-surface-variant">No marks published yet.</p>';
            }

            // Monthly Attendance Trend
            const trHeading = [...document.querySelectorAll('h2')].find(h => /Monthly Attendance Trend/i.test(h.textContent));
            const trCard = trHeading?.closest('div.bg-surface, section');
            if (trCard) {
              const badge = trCard.querySelector('span.rounded-full');
              if (badge) badge.textContent = latest ? `${latest.monthName}: ${latest.percentage}%` : 'No data';
              const barWrap = trCard.querySelector('.h-52');
              const lblWrap = barWrap?.nextElementSibling;
              const last3 = att.slice(-3);
              if (barWrap && lblWrap) {
                if (last3.length) {
                  barWrap.className = `grid grid-cols-${last3.length} gap-6 items-end h-52 border-b border-border pb-2`;
                  lblWrap.className = `grid grid-cols-${last3.length} gap-6 text-center`;
                  barWrap.innerHTML = last3.map(m => `<div class="flex flex-col items-center gap-1.5 h-full justify-end"><span class="font-label text-label-sm tabular-nums">${m.percentage}%</span><div class="w-12 rounded-t ${Number(m.percentage) >= 75 ? 'bg-success' : 'bg-primary'}" style="height:${Math.max(4, Number(m.percentage))}%"></div></div>`).join('');
                  lblWrap.innerHTML = last3.map(m => `<span class="font-label text-label-sm text-on-surface-variant">${esc(m.monthName)}</span>`).join('');
                } else {
                  barWrap.innerHTML = '<div class="col-span-3 text-center text-body-sm text-on-surface-variant self-center">No monthly attendance uploaded yet.</div>';
                  lblWrap.innerHTML = '';
                }
              }
            }

            // Recent Notifications
            const notifHeading = [...document.querySelectorAll('h2')].find(h => /Recent Notifications/i.test(h.textContent));
            const notifList = notifHeading?.closest('div.bg-surface')?.querySelector('ul');
            if (notifList) {
              const notes = [];
              if (latest && Number(latest.percentage || 0) < 75) notes.push({ color: 'bg-danger', title: `Attendance below 75% (${latest.percentage}%)`, sub: `${latest.monthName} record` });
              if (mks.length) notes.push({ color: 'bg-primary', title: `Semester ${p.semester} marks published`, sub: `${mks.length} subject(s)` });
              notifList.innerHTML = notes.length ? notes.map(n => `<li class="py-2.5 flex items-center gap-2.5"><span class="w-2 h-2 rounded-full ${n.color} shrink-0"></span><div><p class="font-body text-body-md text-on-surface">${esc(n.title)}</p><p class="font-body text-body-sm text-on-surface-variant">${esc(n.sub)}</p></div></li>`).join('') : '<li class="py-4 text-body-sm text-on-surface-variant">No recent alerts.</li>';
            }
          }

          if (path.includes('my_attendance') || path.includes('student_mobile_attendance')) {
            const monthSel = document.getElementById('stu-month');
            const tbody = document.querySelector('tbody');
            const drawAttMonth = (rec) => {
              const conducted = rec ? Number(rec.totalClasses || 0) : 0;
              const attended = rec ? Number(rec.attendedClasses || 0) : 0;
              const absent = Math.max(0, conducted - attended);
              const pVal = rec ? Number(rec.percentage || 0) : 0;
              const setA = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
              setA('stu-kpi-absent', absent);
              setA('stu-kpi-attended', attended);
              setA('stu-kpi-conducted', conducted);
              setA('stu-kpi-pct', conducted ? pVal + '%' : '0.0%');
              setA('stu-sheet-meta', `Admission No: ${p.admissionNumber || p.rollNumber} • ${p.fullName} • ${p.academicYear} Sem ${p.semester} • ${rec ? rec.monthName + ' ' + rec.year : 'No records'}`);
              const badge = document.getElementById('stu-eligibility-badge');
              if (badge) {
                badge.textContent = !conducted ? 'Pending' : (pVal >= 75 ? 'Eligible (≥ 75%)' : 'Below 75%');
                badge.className = `px-3 py-1 rounded-full font-label text-label-sm ${!conducted ? 'bg-primary-surface text-on-primary-surface' : (pVal >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
              }
              if (tbody) {
                const entries = rec?.entries || [];
                tbody.innerHTML = entries.length ? entries.map((en, i) => `<tr><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 font-medium">${esc(en.subjectName)}</td><td class="px-4 py-3 tabular-nums">${en.totalClasses}</td><td class="px-4 py-3 tabular-nums">${en.attendedClasses}</td><td class="px-4 py-3 tabular-nums">${Math.max(0, en.totalClasses - en.attendedClasses)}</td><td class="px-4 py-3 tabular-nums">${en.percentage}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${Number(en.percentage) >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${Number(en.percentage) >= 75 ? 'Eligible' : 'Below 75%'}</span></td></tr>`).join('') : '<tr><td colspan="7" class="px-4 py-8 text-center text-on-surface-variant">Attendance is coming soon for this month.</td></tr>';
              }
              const tfoot = document.getElementById('stu-att-tfoot');
              if (tfoot) {
                tfoot.innerHTML = conducted ? `<tr><td class="px-4 py-3" colspan="2">TOTAL</td><td class="px-4 py-3">${conducted}</td><td class="px-4 py-3">${attended}</td><td class="px-4 py-3">${absent}</td><td class="px-4 py-3">${pVal}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${pVal >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${pVal >= 75 ? 'Eligible' : 'Below 75%'}</span></td></tr>` : '';
              }
            };
            document.querySelectorAll('span').forEach(sp => {
              if (sp.textContent.trim() === 'Academic Year (Fixed)' && sp.nextElementSibling) sp.nextElementSibling.textContent = p.academicYear || '—';
              if (sp.textContent.trim() === 'Semester (Fixed)' && sp.nextElementSibling) sp.nextElementSibling.textContent = p.semester ? `Semester ${p.semester}` : '—';
            });
            if (monthSel && att.length) {
              monthSel.innerHTML = att.map((m, i) => `<option value="${i}" ${i === att.length - 1 ? 'selected' : ''}>${esc(m.monthName)} ${m.year}</option>`).join('');
              monthSel.onchange = () => drawAttMonth(att[Number(monthSel.value)]);
            }
            drawAttMonth(att.length ? att[att.length - 1] : null);
          }

          if (path.includes('my_marks') || path.includes('student_mobile_marks')) {
            const tbody = document.querySelector('tbody');
            const semSel = document.getElementById('marks-semester-select');
            const examSel = document.getElementById('marks-exam-select');
            const sems = [...new Set([p.semester, ...mks.map(m => m.semester)].filter(Boolean))].sort((a, b) => a - b);
            if (semSel && sems.length) {
              semSel.innerHTML = sems.map(s => `<option value="${s}" ${Number(s) === Number(p.semester) ? 'selected' : ''}>Semester ${s}</option>`).join('');
            }
            const getStuExamVal = (m, exam) => {
              if (exam === 'Mid-Term 2') return { val: m.mid2Marks, max: 30 };
              if (exam === 'Internal Assessment') return { val: m.internalMarks, max: 30 };
              if (exam === 'Semester External') return { val: m.externalMarks, max: 100 };
              return { val: m.mid1Marks ?? m.totalMarks, max: Number(m.maxMarks || 30) };
            };
            const drawMyMarks = () => {
              const selSem = semSel ? Number(semSel.value || p.semester) : Number(p.semester);
              const exam = examSel?.value || 'Mid-Term 1';
              const rows = mks
                .filter(m => !selSem || !m.semester || Number(m.semester) === selSem)
                .map(m => ({ m, ...getStuExamVal(m, exam) }))
                .filter(x => x.val != null && x.val !== '');
              const totalMax = rows.reduce((a, x) => a + Number(x.max || 30), 0);
              const totalObt = rows.reduce((a, x) => a + Number(x.val || 0), 0);
              const overallM = pct(totalObt, totalMax);
              const setM = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
              setM('stu-marks-total', `${totalObt} / ${totalMax}`);
              setM('stu-marks-pct', rows.length ? overallM + '%' : '0.0%');
              setM('stu-marks-rank', '—');
              setM('stu-marks-meta', `Admission No: ${p.admissionNumber || p.rollNumber} • ${p.fullName} • ${p.academicYear || '—'} • ${selSem ? 'Semester ' + selSem : '—'} • ${exam}`);
              if (rows.length && selSem) {
                const examCode = exam === 'Mid-Term 2' ? 'MID2' : exam === 'Internal Assessment' ? 'INTERNAL' : exam === 'Semester External' ? 'EXTERNAL' : 'MID1';
                request(`/api/student/marks/rank?semester=${selSem}&examType=${examCode}`)
                  .then(rk => { if (rk && rk.rank > 0) setM('stu-marks-rank', `#${rk.rank} / ${rk.totalStudents}`); })
                  .catch(() => {});
              }
              if (tbody) {
                tbody.innerHTML = rows.length ? rows.map((x, i) => {
                  const max = Number(x.max || 30), obt = Number(x.val || 0), mp = pct(obt, max);
                  return `<tr><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 font-medium">${esc(x.m.subjectName)}</td><td class="px-4 py-3 tabular-nums">${max}</td><td class="px-4 py-3 tabular-nums">${obt}</td><td class="px-4 py-3 tabular-nums">${mp}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${mp >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${mp >= 40 ? 'Pass' : 'Review'}</span></td></tr>`;
                }).join('') : `<tr><td colspan="6" class="px-4 py-8 text-center text-on-surface-variant">No ${esc(exam)} marks published yet.</td></tr>`;
              }
              const mkFoot = document.getElementById('stu-marks-tfoot');
              if (mkFoot) {
                mkFoot.innerHTML = rows.length ? `<tr><td class="px-4 py-3" colspan="2">TOTAL</td><td class="px-4 py-3">${totalMax}</td><td class="px-4 py-3">${totalObt}</td><td class="px-4 py-3">${overallM}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${overallM >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${overallM >= 40 ? 'Pass' : 'Review'}</span></td></tr>` : '';
              }
            };
            if (semSel) semSel.onchange = drawMyMarks;
            if (examSel) examSel.onchange = drawMyMarks;
            drawMyMarks();
          }

          if (path.includes('my_profile') || path.includes('student_mobile_profile')) {
            const setField = (labels, val) => {
              document.querySelectorAll('span').forEach((sp) => {
                if (labels.includes(sp.textContent.trim()) && sp.nextElementSibling) sp.nextElementSibling.textContent = val || '—';
              });
            };
            setField(['Student Name', 'Full Name'], p.fullName);
            setField(['Roll Number'], p.rollNumber);
            setField(['Date of Birth'], p.dateOfBirth);
            setField(['Blood Group'], p.bloodGroup);
            setField(['Admission Number'], p.admissionNumber);
            setField(['Father Name'], p.fatherName);
            setField(['Father Mobile Number', 'Father Mobile'], p.fatherMobile);
            setField(['Mother Name'], p.motherName);
            setField(['Mother Mobile Number', 'Mother Mobile'], p.motherMobile);
            setField(['Academic Year'], p.academicYear);
            setField(['Current Semester', 'Semester'], `Semester ${p.semester}`);
            setField(['Class / Section'], `${p.academicYear} CSE (DS)`);
            const regDigits = String(p.rollNumber || '').match(/^\d{2}/);
            setField(['Regulation'], regDigits ? `R${regDigits[0]}` : '—');
            const emailInp = document.getElementById('stu-email'); if (emailInp) emailInp.value = p.email || '';
            const mobInp = document.getElementById('stu-mobile'); if (mobInp) mobInp.value = p.mobile || '';
            const contactForm = emailInp?.closest('form');
            if (contactForm) {
              contactForm.onsubmit = async (ev) => {
                ev.preventDefault();
                const btn = contactForm.querySelector('button[type="submit"]');
                await withButtonLoading(btn, async () => {
                  try {
                    const updated = await request('/api/student/profile', {
                      method: 'PUT',
                      body: JSON.stringify({ email: emailInp.value.trim(), mobile: mobInp.value.trim() })
                    });
                    emailInp.value = updated.email || '';
                    mobInp.value = updated.mobile || '';
                    toast('Contact details saved.');
                  } catch (err) { toast(err.message || 'Could not save contact details.', true); }
                }, 'Saving...');
              };
            }
            // Ensure profile photo card exists on My Profile
            const mainEl = document.querySelector('main');
            if (mainEl && !document.getElementById('sm-stu-photo-card')) {
              const card = document.createElement('section');
              card.id = 'sm-stu-photo-card';
              card.className = 'bg-surface border border-border rounded-lg p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-4';
              card.innerHTML = `<div class="flex items-center gap-4"><div id="sm-stu-photo-box" class="w-16 h-16 rounded-full bg-teal text-on-teal flex items-center justify-center font-headline text-title-lg overflow-hidden shrink-0">${initials(p.fullName || p.rollNumber)}</div><div><p class="font-title text-card-title text-on-surface">${esc(p.fullName || p.rollNumber)}</p><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${esc(p.rollNumber)} • ${esc(p.academicYear || '')}</p></div></div><div><input id="sm-stu-photo-inp" type="file" accept="image/*" hidden><button type="button" id="sm-stu-photo-btn" class="px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md">Upload Photo</button></div>`;
              const headingBlock = mainEl.querySelector('h1')?.closest('div') || mainEl.querySelector('h1');
              if (headingBlock && headingBlock.parentElement === mainEl) headingBlock.after(card);
              else if (headingBlock) headingBlock.parentElement.after(card);
              else mainEl.appendChild(card);
              const photoFlag = p.hasPhoto || user.hasPhoto;
              const photoSrc = p.photoUrl || user.photoUrl;
              if (photoFlag && photoSrc) loadProtectedPhoto(photoSrc, document.getElementById('sm-stu-photo-box'), initials(p.fullName));
              document.getElementById('sm-stu-photo-btn').onclick = () => document.getElementById('sm-stu-photo-inp').click();
              document.getElementById('sm-stu-photo-inp').onchange = async (ev) => {
                const f = ev.target.files?.[0]; if (!f) return;
                const fd = new FormData(); fd.append('file', f);
                await withButtonLoading(document.getElementById('sm-stu-photo-btn'), async () => {
                  try {
                    const u = await request('/api/auth/me/photo', { method: 'POST', body: fd });
                    if (u.hasPhoto && u.photoUrl) {
                      loadProtectedPhoto(u.photoUrl, document.getElementById('sm-stu-photo-box'), initials(p.fullName));
                      applyTopUser(p.fullName, p.rollNumber, true, u.photoUrl);
                    }
                    toast('Profile photo updated.');
                  } catch (err) { toast(err.message, true); }
                }, 'Uploading...');
              };
            }
          }
        } catch (err) { toast(err.message || 'Could not load student data', true); }
        finally { hidePageSkeleton(); }
      })();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(run, 0));
  else setTimeout(run, 0);
})();
