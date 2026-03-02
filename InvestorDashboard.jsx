import { useState, useMemo } from 'react';
import {
  TrendingUp, DollarSign, Clock, CheckCircle, AlertCircle, Target,
  Plus, X, ChevronRight, Pencil, Check
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from 'recharts';

const initialProjects = [
  { id: 1, name: 'TCI Anaheim',           client: 'Remi & Tony', value: 180000, status: 'active' },
  { id: 2, name: 'High Limb - Feb',       client: 'Colin',       value: 13500,  status: 'active' },
  { id: 3, name: 'TCI SugarLock Video',   client: 'Remi & Tony', value: 5000,   status: 'active' },
  { id: 4, name: '4Q Social',             client: 'Kam',         value: 4000,   status: 'active' },
  { id: 5, name: 'Thorne Workshops',      client: 'Michael',     value: 120000, status: 'pipeline' },
  { id: 6, name: 'Securitas Engagement',  client: 'Simon',       value: 100000, status: 'pipeline' },
  { id: 7, name: 'Bakery Pack Redesign',  client: 'LaTres',      value: 90000,  status: 'pipeline' },
  { id: 8, name: 'Olyns - CalRecycle',    client: 'Philip',      value: 78000,  status: 'pipeline' },
  { id: 9, name: 'High Limb - Jan',       client: 'Colin',       value: 13500,  status: 'completed' },
  { id: 10, name: 'Fata Campaign',        client: 'Fata',        value: 35000,  status: 'completed' },
  { id: 11, name: 'Joe Branding',         client: 'Joe',         value: 18000,  status: 'completed' },
  { id: 12, name: 'Tony Social',          client: 'Tony',        value: 15000,  status: 'completed' },
  { id: 13, name: 'Kam Q3',              client: 'Kam',         value: 2500,   status: 'completed' },
];

const initialManualMetrics = {
  netProfit:   344928,
  outstanding: 1330500,
  totalBilled: 2571501,
};

const fmt = (n) => `$${(n / 1000).toFixed(0)}K`;
const fmtFull = (n) => `$${Number(n).toLocaleString()}`;

let nextId = 20;

export default function InvestorDashboard() {
  const [projects, setProjects]           = useState(initialProjects);
  const [manualMetrics, setManualMetrics] = useState(initialManualMetrics);
  const [activeTab, setActiveTab]         = useState('overview');
  const [showAddModal, setShowAddModal]   = useState(false);
  const [editingMetric, setEditingMetric] = useState(null); // key of metric being edited
  const [editingValue, setEditingValue]   = useState('');
  const [sortBy, setSortBy]               = useState('value-desc');
  const [filterClient, setFilterClient]   = useState('all');
  const [newProject, setNewProject]       = useState({ name: '', client: '', value: '', status: 'pipeline' });

  // --- Derived metrics from projects ---
  const activeFees    = useMemo(() => projects.filter(p => p.status === 'active').reduce((s, p) => s + p.value, 0), [projects]);
  const completedFees = useMemo(() => projects.filter(p => p.status === 'completed').reduce((s, p) => s + p.value, 0), [projects]);
  const pipeline      = useMemo(() => projects.filter(p => p.status === 'pipeline').reduce((s, p) => s + p.value, 0), [projects]);

  const collectionRate   = ((manualMetrics.netProfit / (manualMetrics.totalBilled || 1)) * 100).toFixed(1);
  const pipelineGrowthPct = ((pipeline / (activeFees || 1)) * 100).toFixed(0);

  // --- Unique clients for filter dropdown ---
  const allClients = useMemo(() => ['all', ...new Set(projects.map(p => p.client))], [projects]);

  // --- Sorting + filtering helper ---
  const sortAndFilter = (list) => {
    let out = filterClient === 'all' ? list : list.filter(p => p.client === filterClient);
    if (sortBy === 'value-desc') out = [...out].sort((a, b) => b.value - a.value);
    if (sortBy === 'value-asc')  out = [...out].sort((a, b) => a.value - b.value);
    if (sortBy === 'name-asc')   out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    return out;
  };

  const activeProjects    = useMemo(() => sortAndFilter(projects.filter(p => p.status === 'active')),    [projects, sortBy, filterClient]);
  const pipelineProjects  = useMemo(() => sortAndFilter(projects.filter(p => p.status === 'pipeline')),  [projects, sortBy, filterClient]);
  const completedProjects = useMemo(() => sortAndFilter(projects.filter(p => p.status === 'completed')), [projects, sortBy, filterClient]);

  // --- Top clients ---
  const topClients = useMemo(() => {
    const map = {};
    projects.forEach(p => { map[p.client] = (map[p.client] || 0) + p.value; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value }));
  }, [projects]);

  const statusData = [
    { name: 'Active',      value: projects.filter(p => p.status === 'active').length,    color: '#10b981' },
    { name: 'In Pipeline', value: projects.filter(p => p.status === 'pipeline').length,  color: '#f59e0b' },
    { name: 'Completed',   value: projects.filter(p => p.status === 'completed').length, color: '#6366f1' },
  ];

  // --- Actions ---
  const moveProject = (id, newStatus) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  const deleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const addProject = () => {
    if (!newProject.name || !newProject.client || !newProject.value) return;
    setProjects(prev => [...prev, { ...newProject, value: Number(newProject.value), id: nextId++ }]);
    setNewProject({ name: '', client: '', value: '', status: 'pipeline' });
    setShowAddModal(false);
  };

  const startEditMetric = (key, currentValue) => {
    setEditingMetric(key);
    setEditingValue(String(currentValue));
  };

  const saveEditMetric = () => {
    const num = Number(editingValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(num) && num >= 0) {
      setManualMetrics(prev => ({ ...prev, [editingMetric]: num }));
    }
    setEditingMetric(null);
  };

  // --- Sub-components ---
  const EditableMetricCard = ({ icon: Icon, label, metricKey, value, subtext, color }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          {editingMetric === metricKey ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                autoFocus
                className="text-2xl font-bold text-gray-900 border-b-2 border-blue-500 outline-none w-32 bg-transparent"
                value={editingValue}
                onChange={e => setEditingValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') saveEditMetric(); if (e.key === 'Escape') setEditingMetric(null); }}
              />
              <button onClick={saveEditMetric} className="text-green-600 hover:text-green-800">
                <Check className="w-5 h-5" />
              </button>
              <button onClick={() => setEditingMetric(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group cursor-pointer" onClick={() => metricKey && startEditMetric(metricKey, value)}>
              <h3 className="text-3xl font-bold text-gray-900">{fmt(value)}</h3>
              {metricKey && (
                <Pencil className="w-4 h-4 text-gray-300 group-hover:text-blue-400 transition-colors" />
              )}
            </div>
          )}
          {subtext && <p className="text-xs text-gray-500 mt-2">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color} ml-4`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const ProjectCard = ({ project, showMoveUp, showMoveDown, moveUpLabel, moveDownLabel, moveUpStatus, moveDownStatus, borderClass, bgClass, badgeClass }) => (
    <div className={`border ${borderClass} ${bgClass} rounded-lg p-4 relative group`}>
      <button
        onClick={() => deleteProject(project.id)}
        className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="pr-6">
        <h4 className="font-semibold text-gray-900">{project.name}</h4>
        <p className="text-sm text-gray-600 mb-2">{project.client}</p>
        <p className="text-xl font-bold text-gray-900 mb-3">{fmt(project.value)}</p>
        <div className="flex gap-2 flex-wrap">
          {showMoveUp && moveUpStatus && (
            <button
              onClick={() => moveProject(project.id, moveUpStatus)}
              className="flex items-center gap-1 text-xs bg-white border border-gray-300 hover:border-blue-400 hover:text-blue-600 text-gray-600 px-2 py-1 rounded-full transition-colors"
            >
              <ChevronRight className="w-3 h-3" /> {moveUpLabel}
            </button>
          )}
          {showMoveDown && moveDownStatus && (
            <button
              onClick={() => moveProject(project.id, moveDownStatus)}
              className="flex items-center gap-1 text-xs bg-white border border-gray-300 hover:border-amber-400 hover:text-amber-600 text-gray-600 px-2 py-1 rounded-full transition-colors"
            >
              ← {moveDownLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const SortFilterBar = () => (
    <div className="flex gap-3 mb-4 flex-wrap">
      <select
        value={sortBy}
        onChange={e => setSortBy(e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-blue-400"
      >
        <option value="value-desc">Sort: Highest Value</option>
        <option value="value-asc">Sort: Lowest Value</option>
        <option value="name-asc">Sort: Name A–Z</option>
      </select>
      <select
        value={filterClient}
        onChange={e => setFilterClient(e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-blue-400"
      >
        {allClients.map(c => (
          <option key={c} value={c}>{c === 'all' ? 'All Clients' : c}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-1">CANOPY LAUNCH</h1>
            <p className="text-lg text-gray-600">Business Growth & Pipeline Dashboard</p>
            <p className="text-sm text-gray-500 mt-1">Q1 2026 · Click any value to edit</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <EditableMetricCard
            icon={CheckCircle}
            label="Completed Revenue"
            value={completedFees}
            subtext={`${projects.filter(p => p.status === 'completed').length} projects delivered`}
            color="bg-green-500"
          />
          <EditableMetricCard
            icon={TrendingUp}
            label="Active Revenue"
            value={activeFees}
            subtext={`${projects.filter(p => p.status === 'active').length} projects in progress`}
            color="bg-blue-500"
          />
          <EditableMetricCard
            icon={Target}
            label="Pipeline Opportunity"
            value={pipeline}
            subtext={`${pipelineGrowthPct}% of active revenue`}
            color="bg-amber-500"
          />
          <EditableMetricCard
            icon={DollarSign}
            label="Net Profit (YTD)"
            metricKey="netProfit"
            value={manualMetrics.netProfit}
            subtext={`${collectionRate}% collection rate`}
            color="bg-purple-500"
          />
          <EditableMetricCard
            icon={Clock}
            label="Outstanding Invoices"
            metricKey="outstanding"
            value={manualMetrics.outstanding}
            subtext="In accounts receivable"
            color="bg-orange-500"
          />
          <EditableMetricCard
            icon={TrendingUp}
            label="Total Revenue Billed"
            metricKey="totalBilled"
            value={manualMetrics.totalBilled}
            subtext="All-time cumulative"
            color="bg-indigo-500"
          />
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          {[
            { id: 'overview',   label: 'Business Overview' },
            { id: 'active',     label: `Active (${projects.filter(p => p.status === 'active').length})` },
            { id: 'pipeline',   label: `Pipeline (${projects.filter(p => p.status === 'pipeline').length})` },
            { id: 'completed',  label: `Completed (${projects.filter(p => p.status === 'completed').length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status Breakdown</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={90}
                    dataKey="value"
                  >
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                {statusData.map(item => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-gray-700">{item.name}: {item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Clients by Revenue</h3>
              <div className="space-y-4">
                {topClients.map((client, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <p className="font-medium text-gray-900 text-sm">{client.name}</p>
                        <p className="font-semibold text-gray-900 text-sm">{fmt(client.value)}</p>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${(client.value / topClients[0].value) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Tab */}
        {activeTab === 'active' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Active Projects</h3>
            <p className="text-xs text-gray-500 mb-4">Hover a card to delete · Move projects to Pipeline or Completed</p>
            <SortFilterBar />
            {activeProjects.length === 0 ? (
              <p className="text-gray-400 text-center py-12">No active projects</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    borderClass="border-green-200"
                    bgClass="bg-green-50"
                    showMoveUp={true}
                    showMoveDown={true}
                    moveUpLabel="→ Complete"
                    moveUpStatus="completed"
                    moveDownLabel="Pipeline"
                    moveDownStatus="pipeline"
                  />
                ))}
              </div>
            )}
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>Total Active:</strong> {fmt(activeFees)}
              </p>
            </div>
          </div>
        )}

        {/* Pipeline Tab */}
        {activeTab === 'pipeline' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Pipeline Opportunities</h3>
            <p className="text-xs text-gray-500 mb-4">Hover a card to delete · Move to Active when won</p>
            <SortFilterBar />
            {pipelineProjects.length === 0 ? (
              <p className="text-gray-400 text-center py-12">No pipeline projects</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pipelineProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    borderClass="border-amber-200"
                    bgClass="bg-amber-50"
                    showMoveUp={true}
                    showMoveDown={false}
                    moveUpLabel="→ Active"
                    moveUpStatus="active"
                  />
                ))}
              </div>
            )}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>Total Pipeline:</strong> {fmt(pipeline)} — {pipelineGrowthPct}% growth potential on active revenue
              </p>
            </div>
          </div>
        )}

        {/* Completed Tab */}
        {activeTab === 'completed' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed Projects</h3>
            <p className="text-xs text-gray-500 mb-4">Hover a card to delete · Move back to Active if needed</p>
            <SortFilterBar />
            {completedProjects.length === 0 ? (
              <p className="text-gray-400 text-center py-12">No completed projects</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    borderClass="border-indigo-200"
                    bgClass="bg-indigo-50"
                    showMoveDown={true}
                    showMoveUp={false}
                    moveDownLabel="Active"
                    moveDownStatus="active"
                  />
                ))}
              </div>
            )}
            <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
              <p className="text-sm text-indigo-900">
                <strong>Total Completed:</strong> {fmt(completedFees)}
              </p>
            </div>
          </div>
        )}

        {/* Growth Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-6">
            <h4 className="font-semibold text-green-900 mb-2">Current Run Rate</h4>
            <p className="text-3xl font-bold text-green-700">{fmt(completedFees + activeFees)}</p>
            <p className="text-sm text-green-700 mt-2">Completed + Active revenue</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
            <h4 className="font-semibold text-blue-900 mb-2">Pipeline Potential</h4>
            <p className="text-3xl font-bold text-blue-700">{pipelineGrowthPct}%</p>
            <p className="text-sm text-blue-700 mt-2">Pipeline vs. current revenue</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6">
            <h4 className="font-semibold text-purple-900 mb-2">Collection Rate</h4>
            <p className="text-3xl font-bold text-purple-700">{collectionRate}%</p>
            <p className="text-sm text-purple-700 mt-2">Net profit to total billed</p>
          </div>
        </div>
      </div>

      {/* Add Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Add New Project</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  placeholder="e.g. Spring Campaign"
                  value={newProject.name}
                  onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  placeholder="e.g. Colin"
                  value={newProject.client}
                  onChange={e => setNewProject(p => ({ ...p, client: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Value ($)</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  placeholder="e.g. 25000"
                  type="number"
                  value={newProject.value}
                  onChange={e => setNewProject(p => ({ ...p, value: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
                <select
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                  value={newProject.status}
                  onChange={e => setNewProject(p => ({ ...p, status: e.target.value }))}
                >
                  <option value="pipeline">Pipeline</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 border border-gray-200 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addProject}
                disabled={!newProject.name || !newProject.client || !newProject.value}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                Add Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
