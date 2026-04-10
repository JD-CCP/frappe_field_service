/**
 * Field Dispatch Board
 * =====================
 * Combined Gantt + Calendar (Day/Week/Month) views for scheduling Technical Teams.
 * Route: /field-dispatch
 */

frappe.pages["field-dispatch"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Field Dispatch Board"),
		single_column: true,
	});

	// ── State ──
	const state = {
		view: "Week",
		anchor: new Date(),
		teams: [],
		tasks: [],
		onCall: [],
	};
	let _ready = false;

	// ── Toolbar ──
	const today = frappe.datetime.get_today();

	const $startDate = page.add_field({
		fieldtype: "Date", fieldname: "start_date", label: __("From"),
		default: today, change() { if (_ready) loadData(); },
	});
	const $endDate = page.add_field({
		fieldtype: "Date", fieldname: "end_date", label: __("To"),
		default: frappe.datetime.add_days(today, 7), change() { if (_ready) loadData(); },
	});
	const $teamFilter = page.add_field({
		fieldtype: "Link", fieldname: "team", label: __("Team"),
		options: "Technical Team", change() { if (_ready) loadData(); },
	});
	const $projectFilter = page.add_field({
		fieldtype: "Link", fieldname: "project", label: __("Project"),
		options: "Project", change() { if (_ready) loadData(); },
	});

	page.add_button(__("Today"), () => {
		state.anchor = new Date();
		$startDate.set_value(frappe.datetime.get_today());
		$endDate.set_value(frappe.datetime.add_days(frappe.datetime.get_today(), 7));
		loadData();
	});
	page.add_button(__("← Prev"), () => navigate(-1));
	page.add_button(__("Next →"), () => navigate(1));
	page.add_button(__("Refresh"), () => loadData(), { icon: "refresh" });
	page.add_button(__("New Job"), () => frappe.new_doc("Task"), { btn_class: "btn-primary" });

	// ── Page body ──
	const $body = $(wrapper).find(".page-content");
	$body.html(`
        <div id="fd-root" style="padding:12px 4px;">
            <!-- On-Call Banner -->
            <div id="fd-oncall-banner" class="fd-oncall-banner">
                <div class="fd-oncall-label">
                    <span class="fd-oncall-dot"></span>
                    <b>${__("On Call Today")}</b>
                </div>
                <div id="fd-oncall-list" class="fd-oncall-list">
                    <span class="text-muted">${__("Loading…")}</span>
                </div>
            </div>

            <!-- View Toggles -->
            <div class="fd-board-header">
                <h4 id="fd-title" class="fd-board-title">${__("Dispatch Timeline")}</h4>
                <div class="fd-view-toggles">
                    <button class="btn btn-xs fd-view-btn" data-view="Day">${__("Day")}</button>
                    <button class="btn btn-xs fd-view-btn active" data-view="Week">${__("Week")}</button>
                    <button class="btn btn-xs fd-view-btn" data-view="Month">${__("Month")}</button>
                    <button class="btn btn-xs fd-view-btn" data-view="Gantt">${__("Gantt")}</button>
                </div>
            </div>

            <!-- Legend -->
            <div class="fd-legend">
                <span class="fd-legend-item fd-type-installation"><span class="fd-legend-dot"></span>${__("Data/Fibre Installation")}</span>
                <span class="fd-legend-item fd-type-breakdown"><span class="fd-legend-dot"></span>${__("Breakdown/Callout")}</span>
                <span class="fd-legend-item fd-type-maintenance"><span class="fd-legend-dot"></span>${__("Maintenance")}</span>
                <span class="fd-legend-item fd-type-other"><span class="fd-legend-dot"></span>${__("Other")}</span>
            </div>

            <!-- Main Content Area -->
            <div id="fd-calendar" class="fd-calendar"></div>

            <!-- Gantt View (original) -->
            <div id="fd-gantt-wrapper" class="fd-gantt-wrapper hidden">
                <div id="fd-team-labels" class="fd-team-labels"></div>
                <div id="fd-gantt-area" class="fd-gantt-area">
                    <div id="fd-gantt" class="fd-gantt"></div>
                </div>
            </div>

            <!-- Empty State -->
            <div id="fd-empty" class="fd-empty hidden">
                <div class="fd-empty-icon">📋</div>
                <div class="fd-empty-text">${__("No jobs scheduled for this period.")}</div>
                <button class="btn btn-primary btn-sm" onclick="frappe.new_doc('Task')">
                    ${__("Create Job")}
                </button>
            </div>
        </div>
    `);

	injectStyles();

	// View toggle
	$(wrapper).on("click", ".fd-view-btn", function () {
		state.view = $(this).data("view");
		$(".fd-view-btn").removeClass("active");
		$(this).addClass("active");
		loadData();
	});

	// ── Navigation ──
	function navigate(dir) {
		const d = state.anchor;
		if (state.view === "Day") d.setDate(d.getDate() + dir);
		else if (state.view === "Week") d.setDate(d.getDate() + dir * 7);
		else if (state.view === "Month") d.setMonth(d.getMonth() + dir);
		else {
			// Gantt: shift by date range
			const s = $startDate.get_value();
			const e = $endDate.get_value();
			const diff = frappe.datetime.get_diff(e, s) || 7;
			$startDate.set_value(frappe.datetime.add_days(s, dir * diff));
			$endDate.set_value(frappe.datetime.add_days(e, dir * diff));
		}
		loadData();
	}

	// ── Date helpers ──
	function fmt(d) { return d.toISOString().slice(0, 10); }
	function startOfWeek(d) { const s = new Date(d); s.setDate(s.getDate() - s.getDay()); return s; }
	function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
	function esc(s) { return frappe.utils.escape_html(s || ""); }

	function getRange() {
		if (state.view === "Day") return { start: fmt(state.anchor), end: fmt(state.anchor) };
		if (state.view === "Week") {
			const s = startOfWeek(state.anchor);
			return { start: fmt(s), end: fmt(addDays(s, 6)) };
		}
		if (state.view === "Month") {
			const d = state.anchor;
			const s = new Date(d.getFullYear(), d.getMonth(), 1);
			const e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
			return { start: fmt(s), end: fmt(e) };
		}
		// Gantt: use toolbar date fields
		return { start: $startDate.get_value(), end: $endDate.get_value() };
	}

	function getTitleText() {
		const d = state.anchor;
		const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
		const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
		if (state.view === "Day")
			return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
		if (state.view === "Week") {
			const s = startOfWeek(d), e = addDays(s, 6);
			return `${s.getDate()} ${months[s.getMonth()]} – ${e.getDate()} ${months[e.getMonth()]} ${e.getFullYear()}`;
		}
		if (state.view === "Month") return `${months[d.getMonth()]} ${d.getFullYear()}`;
		return __("Dispatch Timeline");
	}

	// ── Load ──
	let _loadTimer = null;
	function loadData() {
		clearTimeout(_loadTimer);
		_loadTimer = setTimeout(_doLoad, 50);
	}
	function _doLoad() {
		const range = getRange();
		const team = $teamFilter.get_value();
		const project = $projectFilter.get_value();

		Promise.all([
			frappe.call({
				method: "field_services.field_services.api.get_calendar_data",
				args: { start_date: range.start, end_date: range.end, team: team || null, project: project || null },
			}),
			frappe.call({ method: "field_services.field_services.api.get_on_call_today" }),
			frappe.call({ method: "field_services.field_services.api.get_technical_teams" }),
		]).then(([taskResp, onCallResp, teamResp]) => {
			state.tasks = taskResp.message || [];
			state.onCall = onCallResp.message || [];
			state.teams = teamResp.message || [];

			if (team) state.teams = state.teams.filter(t => t.name === team);

			renderOnCallBanner();
			$("#fd-title").text(getTitleText());
			render();
		});
	}

	// ── On-Call Banner ──
	function renderOnCallBanner() {
		const $list = $("#fd-oncall-list");
		if (!state.onCall.length) {
			$list.html(`<span class="text-muted">${__("No on-call assignments today")}</span>`);
			return;
		}
		$list.html(state.onCall.map(oc => `
            <span class="fd-oncall-person">
                ${frappe.avatar(oc.employee, "avatar-small", oc.employee_name)}
                <span>${esc(oc.employee_name)}</span>
            </span>
        `).join(""));
	}

	// ── Render dispatcher ──
	function render() {
		const $cal = $("#fd-calendar");
		const $gantt = $("#fd-gantt-wrapper");
		const $empty = $("#fd-empty");

		if (state.view === "Gantt") {
			$cal.addClass("hidden");
			$gantt.removeClass("hidden");
			renderGantt();
		} else {
			$gantt.addClass("hidden");
			$cal.removeClass("hidden").empty();
			if (state.view === "Day") renderDay($cal);
			else if (state.view === "Week") renderWeek($cal);
			else renderMonth($cal);
		}

		if (!state.tasks.length && !state.teams.length) {
			$cal.addClass("hidden"); $gantt.addClass("hidden"); $empty.removeClass("hidden");
		} else {
			$empty.addClass("hidden");
		}
	}

	// ═══════════════════════════════════════════════════════
	// DAY VIEW — 24 hours
	// ═══════════════════════════════════════════════════════
	function renderDay($cal) {
		const dateStr = fmt(state.anchor);
		let html = '<div class="fd-day-grid">';
		// Header
		html += '<div class="fd-day-header-row"><div class="fd-tcol"></div>';
		for (let h = 0; h < 24; h++) {
			html += `<div class="fd-hcol">${String(h).padStart(2, "0")}:00</div>`;
		}
		html += '</div>';
		// Team rows
		state.teams.forEach(team => {
			html += '<div class="fd-day-row">';
			html += `<div class="fd-tcol fd-tlabel">${esc(team.team_name)}</div>`;
			for (let h = 0; h < 24; h++) {
				const tasks = getTasksForHour(team.name, dateStr, h);
				html += `<div class="fd-hcell" data-team="${esc(team.name)}" data-date="${dateStr}" data-hour="${h}">`;
				tasks.forEach(t => { html += taskBlock(t); });
				html += '</div>';
			}
			html += '</div>';
		});
		html += '</div>';
		$cal.html(html);
	}

	function getTasksForHour(teamName, dateStr, hour) {
		return state.tasks.filter(t => {
			if (t.custom_technical_team !== teamName) return false;
			const s = new Date(t.custom_scheduled_start);
			const e = new Date(t.custom_scheduled_end);
			const cs = new Date(dateStr + "T" + String(hour).padStart(2, "0") + ":00:00");
			const ce = new Date(dateStr + "T" + String(hour + 1).padStart(2, "0") + ":00:00");
			return s < ce && e > cs;
		});
	}

	// ═══════════════════════════════════════════════════════
	// WEEK VIEW
	// ═══════════════════════════════════════════════════════
	function renderWeek($cal) {
		const ws = startOfWeek(state.anchor);
		const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
		let html = '<div class="fd-week-grid">';
		html += '<div class="fd-week-hrow"><div class="fd-tcol"></div>';
		for (let i = 0; i < 7; i++) {
			const d = addDays(ws, i);
			const isToday = fmt(d) === fmt(new Date());
			html += `<div class="fd-dcol${isToday ? ' fd-today' : ''}">${dayNames[i]}<br><span class="fd-dnum">${d.getDate()}</span></div>`;
		}
		html += '</div>';
		state.teams.forEach(team => {
			html += '<div class="fd-week-row">';
			html += `<div class="fd-tcol fd-tlabel">${esc(team.team_name)}</div>`;
			for (let i = 0; i < 7; i++) {
				const d = addDays(ws, i);
				const ds = fmt(d);
				const isToday = ds === fmt(new Date());
				const tasks = getTasksForDate(team.name, ds);
				html += `<div class="fd-wcell${isToday ? ' fd-today-cell' : ''}" data-team="${esc(team.name)}" data-date="${ds}">`;
				tasks.forEach(t => { html += taskBlock(t); });
				html += '</div>';
			}
			html += '</div>';
		});
		html += '</div>';
		$cal.html(html);
	}

	// ═══════════════════════════════════════════════════════
	// MONTH VIEW
	// ═══════════════════════════════════════════════════════
	function renderMonth($cal) {
		const d = state.anchor;
		const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
		const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
		const startDay = firstDay.getDay();
		const totalDays = lastDay.getDate();
		const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

		let html = '<div class="fd-month-grid">';
		html += '<div class="fd-month-hrow">';
		dayNames.forEach(n => { html += `<div class="fd-month-hcell">${n}</div>`; });
		html += '</div><div class="fd-month-body">';

		let cell = 0;
		let row = '<div class="fd-month-row">';
		for (let i = 0; i < startDay; i++) { row += '<div class="fd-month-cell fd-month-empty"></div>'; cell++; }
		for (let day = 1; day <= totalDays; day++) {
			const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
			const isToday = ds === fmt(new Date());
			const tasks = getTasksAllTeams(ds);
			row += `<div class="fd-month-cell${isToday ? ' fd-today-cell' : ''}" data-date="${ds}">`;
			row += `<div class="fd-mday${isToday ? ' fd-today-num' : ''}">${day}</div>`;
			tasks.slice(0, 3).forEach(t => { row += taskBlockSm(t); });
			if (tasks.length > 3) row += `<div class="fd-more">+${tasks.length - 3} more</div>`;
			row += '</div>';
			cell++;
			if (cell % 7 === 0) { row += '</div>'; html += row; row = '<div class="fd-month-row">'; }
		}
		while (cell % 7 !== 0) { row += '<div class="fd-month-cell fd-month-empty"></div>'; cell++; }
		row += '</div>';
		html += row + '</div></div>';
		$cal.html(html);
	}

	// ═══════════════════════════════════════════════════════
	// GANTT VIEW (original)
	// ═══════════════════════════════════════════════════════
	function renderGantt() {
		const $ganttEl = document.getElementById("fd-gantt");
		const $teamLabels = $("#fd-team-labels");
		$ganttEl.innerHTML = "";
		$teamLabels.empty();

		if (!state.tasks.length) return;

		const teamOrder = state.teams.map(t => t.name);
		const tasksByTeam = {};
		state.tasks.forEach(t => {
			const k = t.custom_technical_team || "Unassigned";
			if (!tasksByTeam[k]) tasksByTeam[k] = [];
			tasksByTeam[k].push(t);
		});
		const activeTeams = [
			...teamOrder.filter(k => tasksByTeam[k]),
			...Object.keys(tasksByTeam).filter(k => !teamOrder.includes(k)),
		];

		const ganttTasks = [];
		activeTeams.forEach(teamName => {
			(tasksByTeam[teamName] || []).forEach(t => {
				const start = t.custom_scheduled_start ? t.custom_scheduled_start.replace(" ", "T") : ($startDate.get_value() + "T08:00:00");
				const end = t.custom_scheduled_end ? t.custom_scheduled_end.replace(" ", "T") : ($startDate.get_value() + "T17:00:00");
				ganttTasks.push({
					id: t.name, name: t.subject || t.name, start, end, progress: 0,
					custom_class: getJobTypeClass(t.custom_job_type),
					_team: teamName, _jobType: t.custom_job_type, _project: t.project,
				});
			});
		});

		const ROW_HEIGHT = 38, HEADER_HEIGHT = 55;
		$teamLabels.css({ paddingTop: HEADER_HEIGHT + "px" });
		activeTeams.forEach(teamName => {
			const count = (tasksByTeam[teamName] || []).length;
			$teamLabels.append(`
                <div class="fd-team-label" style="height:${ROW_HEIGHT * count}px; min-height:${ROW_HEIGHT}px">
                    <span class="fd-team-label-name">${esc(teamName)}</span>
                    <span class="fd-team-label-count badge">${count}</span>
                </div>
            `);
		});

		try {
			new Gantt("#fd-gantt", ganttTasks, {
				view_mode: "Day",
				date_format: "YYYY-MM-DDTHH:mm:ss",
				popup_trigger: "click",
				on_click: (task) => frappe.set_route("Form", "Task", task.id),
				on_date_change: (task, start, end) => {
					frappe.call({
						method: "frappe.client.set_value",
						args: { doctype: "Task", name: task.id, fieldname: { custom_scheduled_start: frappe.datetime.str_to_user(start), custom_scheduled_end: frappe.datetime.str_to_user(end) } },
						callback() { frappe.show_alert({ message: __("Schedule updated"), indicator: "green" }); },
					});
				},
				on_progress_change: () => { },
				popup: (task) => `
                    <div class="fd-popup">
                        <div class="fd-popup-title">${esc(task.name)}</div>
                        <div class="fd-popup-meta">
                            <b>${__("Team")}:</b> ${esc(task._team)}<br>
                            <b>${__("Type")}:</b> ${esc(task._jobType || "—")}<br>
                            <b>${__("Project")}:</b> ${esc(task._project || "—")}
                        </div>
                        <div class="fd-popup-times">${task.start} → ${task.end}</div>
                        <a href="/app/task/${task.id}" class="btn btn-xs btn-primary fd-popup-btn" target="_blank">${__("Open")}</a>
                    </div>
                `,
			});
		} catch (e) {
			renderFallbackTable();
		}
	}

	function renderFallbackTable() {
		const $ganttEl = document.getElementById("fd-gantt");
		let html = `<div class="fd-fallback-table"><table class="table table-bordered"><thead><tr>
            <th>${__("Job")}</th><th>${__("Team")}</th><th>${__("Type")}</th>
            <th>${__("Start")}</th><th>${__("End")}</th><th>${__("Status")}</th>
        </tr></thead><tbody>`;
		state.tasks.forEach(t => {
			const cls = getJobTypeClass(t.custom_job_type);
			html += `<tr class="${cls}" onclick="frappe.set_route('Form','Task','${t.name}')" style="cursor:pointer">
                <td>${esc(t.subject || t.name)}</td><td>${esc(t.custom_technical_team || "—")}</td>
                <td>${esc(t.custom_job_type || "—")}</td><td>${t.custom_scheduled_start || "—"}</td>
                <td>${t.custom_scheduled_end || "—"}</td>
                <td><span class="indicator-pill ${t.status === 'Open' ? 'blue' : 'green'}">${t.status}</span></td>
            </tr>`;
		});
		html += '</tbody></table></div>';
		$ganttEl.innerHTML = html;
	}

	// ── Shared helpers ──
	function getTasksForDate(teamName, dateStr) {
		return state.tasks.filter(t => {
			if (t.custom_technical_team !== teamName) return false;
			const s = t.custom_scheduled_start.slice(0, 10);
			const e = t.custom_scheduled_end.slice(0, 10);
			return dateStr >= s && dateStr <= e;
		});
	}

	function getTasksAllTeams(dateStr) {
		return state.tasks.filter(t => {
			const s = t.custom_scheduled_start.slice(0, 10);
			const e = t.custom_scheduled_end.slice(0, 10);
			return dateStr >= s && dateStr <= e;
		});
	}

	function formatTime(dt) {
		if (!dt) return "";
		const parts = dt.split(" ");
		return parts.length > 1 ? parts[1].slice(0, 5) : "";
	}

	function taskBlock(t) {
		const cls = getJobTypeClass(t.custom_job_type);
		const time = formatTime(t.custom_scheduled_start) + " – " + formatTime(t.custom_scheduled_end);
		const proj = t.project ? `<span class="fd-block-project">${esc(t.project)}</span>` : '';
		return `<div class="fd-task-block ${cls}" data-task="${esc(t.name)}" title="${esc(t.subject)}">
            <div class="fd-block-subject">${esc(t.subject || t.name)}</div>
            <div class="fd-block-time">${time}</div>
            ${proj}
        </div>`;
	}

	function taskBlockSm(t) {
		const cls = getJobTypeClass(t.custom_job_type);
		return `<div class="fd-task-block-sm ${cls}" data-task="${esc(t.name)}" title="${esc(t.subject)}">
            <span class="fd-block-dot"></span>${esc(t.custom_technical_team)}: ${esc(t.subject || t.name)}
        </div>`;
	}

	function getJobTypeClass(jobType) {
		const map = {
			"Data/Fibre Installation": "fd-type-installation",
			"Breakdown/Callout": "fd-type-breakdown",
			"Maintenance": "fd-type-maintenance",
		};
		return map[jobType] || "fd-type-other";
	}

	function setupClicks() {
		const $cal = $("#fd-calendar");
		$cal.on("click", ".fd-task-block, .fd-task-block-sm", function (e) {
			e.stopPropagation();
			const taskId = $(this).data("task");
			if (taskId) frappe.set_route("Form", "Task", taskId);
		});
		$cal.on("click", ".fd-wcell, .fd-hcell, .fd-month-cell", function (e) {
			if ($(this).hasClass("fd-month-empty")) return;
			if ($(e.target).closest(".fd-task-block, .fd-task-block-sm").length) return;
			const team = $(this).data("team") || "";
			const date = $(this).data("date") || fmt(state.anchor);
			const hour = $(this).data("hour");
			let start = date + " 08:00:00", end = date + " 17:00:00";
			if (hour !== undefined) {
				start = date + " " + String(hour).padStart(2, "0") + ":00:00";
				end = date + " " + String(parseInt(hour) + 1).padStart(2, "0") + ":00:00";
			}
			const args = { custom_scheduled_start: start, custom_scheduled_end: end };
			if (team) args.custom_technical_team = team;
			frappe.new_doc("Task", args);
		});
	}

	// Setup click handlers ONCE, then load data
	setupClicks();
	_ready = true;
	loadData();
};

// ── Styles ──
function injectStyles() {
	if (document.getElementById("fd-styles")) return;
	const style = document.createElement("style");
	style.id = "fd-styles";
	style.textContent = `
        /* On-call banner */
        .fd-oncall-banner {
            display:flex; align-items:center; gap:16px;
            background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);
            color:#fff; border-radius:10px; padding:12px 20px; margin-bottom:16px;
            box-shadow:0 4px 15px rgba(0,0,0,.2);
        }
        .fd-oncall-label { display:flex; align-items:center; gap:8px; font-size:13px; white-space:nowrap; }
        .fd-oncall-dot { width:10px; height:10px; border-radius:50%; background:#2ecc71; animation:fd-pulse 2s infinite; display:inline-block; }
        @keyframes fd-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(1.3)} }
        .fd-oncall-list { display:flex; flex-wrap:wrap; gap:10px; font-size:13px; }
        .fd-oncall-person { display:flex; align-items:center; gap:6px; background:rgba(255,255,255,.1); border-radius:20px; padding:3px 10px 3px 3px; }

        /* Board header */
        .fd-board-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
        .fd-board-title { margin:0; font-size:15px; font-weight:600; }
        .fd-view-toggles { display:flex; gap:4px; }
        .fd-view-btn {
            border:1px solid var(--border-color,#d1d8dd); border-radius:6px; padding:3px 12px;
            font-size:12px; background:transparent; cursor:pointer; color:var(--text-muted,#8d99a6);
            transition:all .2s;
        }
        .fd-view-btn.active, .fd-view-btn:hover { background:var(--primary,#5e64ff); color:#fff; border-color:var(--primary,#5e64ff); }

        /* Legend */
        .fd-legend { display:flex; flex-wrap:wrap; gap:16px; margin-bottom:12px; font-size:12px; }
        .fd-legend-item { display:flex; align-items:center; gap:6px; color:var(--text-muted,#8d99a6); }
        .fd-legend-dot { width:12px; height:12px; border-radius:3px; }
        .fd-type-installation .fd-legend-dot { background:#3498db; }
        .fd-type-breakdown .fd-legend-dot { background:#e74c3c; }
        .fd-type-maintenance .fd-legend-dot { background:#f39c12; }
        .fd-type-other .fd-legend-dot { background:#95a5a6; }

        /* Hidden helper */
        .hidden { display:none!important; }

        /* ── Team label column (shared) ── */
        .fd-tcol { width:140px; min-width:140px; padding:6px 10px; font-size:12px; }
        .fd-tlabel { font-weight:600; background:var(--fg-color,#fff); border-right:2px solid var(--border-color,#d1d8dd); position:sticky; left:0; z-index:2; }

        /* ── DAY VIEW ── */
        .fd-day-grid { overflow-x:auto; border:1px solid var(--border-color,#d1d8dd); border-radius:8px; }
        .fd-day-header-row { display:flex; border-bottom:2px solid var(--border-color); background:var(--subtle-fg,#f7f8fa); position:sticky; top:0; z-index:3; }
        .fd-day-row { display:flex; border-bottom:1px solid var(--border-color,#eff2f5); min-height:60px; }
        .fd-hcol { width:70px; min-width:70px; padding:8px 2px; font-size:10px; text-align:center; font-weight:500; color:var(--text-muted); }
        .fd-hcell { width:70px; min-width:70px; border-left:1px solid var(--border-color,#eff2f5); padding:2px; cursor:pointer; transition:background .15s; }
        .fd-hcell:hover { background:var(--control-bg,#f4f5f6); }

        /* ── WEEK VIEW ── */
        .fd-week-grid { border:1px solid var(--border-color,#d1d8dd); border-radius:8px; overflow:hidden; }
        .fd-week-hrow { display:flex; border-bottom:2px solid var(--border-color); background:var(--subtle-fg,#f7f8fa); }
        .fd-dcol { flex:1; padding:8px; text-align:center; font-size:12px; font-weight:500; color:var(--text-muted); }
        .fd-dcol.fd-today { background:rgba(94,100,255,.08); color:var(--primary,#5e64ff); font-weight:700; }
        .fd-dnum { font-size:16px; font-weight:700; color:var(--text-color,#27272a); }
        .fd-week-row { display:flex; border-bottom:1px solid var(--border-color,#eff2f5); min-height:80px; }
        .fd-wcell { flex:1; border-left:1px solid var(--border-color,#eff2f5); padding:4px; cursor:pointer; transition:background .15s; overflow-y:auto; max-height:160px; }
        .fd-wcell:hover { background:var(--control-bg,#f4f5f6); }
        .fd-today-cell { background:rgba(94,100,255,.03); }

        /* ── MONTH VIEW ── */
        .fd-month-grid { border:1px solid var(--border-color,#d1d8dd); border-radius:8px; overflow:hidden; }
        .fd-month-hrow { display:flex; background:var(--subtle-fg,#f7f8fa); border-bottom:2px solid var(--border-color); }
        .fd-month-hcell { flex:1; padding:8px; text-align:center; font-size:12px; font-weight:600; color:var(--text-muted); }
        .fd-month-row { display:flex; }
        .fd-month-cell { flex:1; min-height:90px; border:1px solid var(--border-color,#eff2f5); padding:4px; cursor:pointer; transition:background .15s; overflow:hidden; }
        .fd-month-cell:hover { background:var(--control-bg,#f4f5f6); }
        .fd-month-empty { background:var(--subtle-fg,#fafbfc); cursor:default; }
        .fd-mday { font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:4px; }
        .fd-today-num { color:var(--primary,#5e64ff); }
        .fd-more { font-size:10px; color:var(--primary,#5e64ff); cursor:pointer; padding:2px 0; }

        /* ── GANTT WRAPPER ── */
        .fd-gantt-wrapper { display:flex; border:1px solid var(--border-color,#d1d8dd); border-radius:10px; overflow:hidden; min-height:300px; }
        .fd-team-labels { width:180px; min-width:180px; border-right:2px solid var(--border-color,#d1d8dd); background:var(--fg-color,#fff); display:flex; flex-direction:column; }
        .fd-team-label { display:flex; align-items:center; justify-content:space-between; padding:0 12px; border-bottom:1px solid var(--border-color,#eff2f5); font-size:12px; font-weight:500; color:var(--text-color,#27272a); }
        .fd-team-label-name { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:130px; }
        .fd-team-label-count { background:var(--gray-100,#f0f3f7); color:var(--text-muted,#8d99a6); border-radius:10px; padding:1px 7px; font-size:10px; }
        .fd-gantt-area { flex:1; overflow-x:auto; overflow-y:hidden; }
        #fd-gantt { min-width:600px; }

        /* Gantt bar colours */
        .gantt .bar-wrapper.fd-type-installation .bar { fill:#3498db!important; }
        .gantt .bar-wrapper.fd-type-breakdown .bar { fill:#e74c3c!important; }
        .gantt .bar-wrapper.fd-type-maintenance .bar { fill:#f39c12!important; }
        .gantt .bar-wrapper.fd-type-other .bar { fill:#95a5a6!important; }
        .gantt .bar-wrapper.fd-type-installation .bar-progress { fill:#2980b9!important; }
        .gantt .bar-wrapper.fd-type-breakdown .bar-progress { fill:#c0392b!important; }
        .gantt .bar-wrapper.fd-type-maintenance .bar-progress { fill:#d35400!important; }
        .gantt .bar-wrapper.fd-type-other .bar-progress { fill:#7f8c8d!important; }

        /* ── Task blocks ── */
        .fd-task-block {
            border-radius:5px; padding:4px 6px; margin-bottom:3px; font-size:11px;
            cursor:pointer; color:#fff; transition:transform .1s,box-shadow .1s;
        }
        .fd-task-block:hover { transform:scale(1.02); box-shadow:0 2px 8px rgba(0,0,0,.15); }
        .fd-block-subject { font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .fd-block-time { font-size:10px; opacity:.85; }
        .fd-block-project { font-size:10px; opacity:.75; font-style:italic; display:block; }
        .fd-task-block-sm {
            border-radius:4px; padding:2px 5px; margin-bottom:2px; font-size:10px;
            cursor:pointer; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .fd-block-dot { display:inline-block; width:6px; height:6px; border-radius:50%; background:rgba(255,255,255,.7); margin-right:4px; }

        /* Task block job-type colours */
        .fd-type-installation { background:#3498db; }
        .fd-type-breakdown { background:#e74c3c; }
        .fd-type-maintenance { background:#f39c12; }
        .fd-type-other { background:#95a5a6; }

        /* Popup */
        .fd-popup { min-width:220px; font-size:13px; }
        .fd-popup-title { font-weight:600; margin-bottom:8px; font-size:14px; }
        .fd-popup-meta { line-height:1.8; color:var(--text-muted,#8d99a6); margin-bottom:8px; }
        .fd-popup-times { font-size:11px; color:var(--text-muted,#8d99a6); margin-bottom:10px; }
        .fd-popup-btn { width:100%; text-align:center; }

        /* Empty state */
        .fd-empty { text-align:center; padding:60px 20px; color:var(--text-muted,#8d99a6); }
        .fd-empty-icon { font-size:48px; margin-bottom:12px; }
        .fd-empty-text { font-size:15px; margin-bottom:16px; }

        /* Fallback table */
        .fd-type-installation td:first-child { border-left:4px solid #3498db; }
        .fd-type-breakdown td:first-child { border-left:4px solid #e74c3c; }
        .fd-type-maintenance td:first-child { border-left:4px solid #f39c12; }
        .fd-type-other td:first-child { border-left:4px solid #95a5a6; }
    `;
	document.head.appendChild(style);
}
