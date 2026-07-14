import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/PageHeader';
import { Settings, Briefcase, Users, LayoutDashboard } from 'lucide-react';
import { Modal } from '../components/Modal';
import toast from 'react-hot-toast';
import { roleBadgeClass } from '../utils/scoring';

export function AdminView() {
  const { areas, members, addArea, removeArea, editArea, addMember, updateMember, removeMember } = useAppStore();

  const [newArea, setNewArea] = useState('');
  const [editAreaModal, setEditAreaModal] = useState<{ open: boolean; oldName: string; newName: string }>({ open: false, oldName: '', newName: '' });
  
  const [newMember, setNewMember] = useState({ name: '', email: '', area: '', role: '' });
  const [editMemberModal, setEditMemberModal] = useState<{ open: boolean; id: string; name: string; email: string; area: string; role: string } | null>(null);

  const handleAddArea = () => {
    const val = newArea.trim();
    if (!val) { toast.error('Escribe el nombre del área'); return; }
    if (areas.includes(val)) { toast.error('Esa área ya existe'); return; }
    addArea(val);
    setNewArea('');
    toast.success(`Área creada: ${val}`);
  };

  const handleEditArea = () => {
    const val = editAreaModal.newName.trim();
    if (!val) { toast.error('El nombre no puede estar vacío'); return; }
    if (val !== editAreaModal.oldName && areas.includes(val)) { toast.error('Esa área ya existe'); return; }
    editArea(editAreaModal.oldName, val);
    setEditAreaModal({ open: false, oldName: '', newName: '' });
    toast.success(`Área renombrada a: ${val}`);
  };

  const handleRemoveArea = (name: string) => {
    const count = members.filter(m => m.area === name).length;
    if (count > 0) {
      if (!confirm(`¿Eliminar el área "${name}"? Tiene ${count} miembro(s) asignado(s). Se quedarán sin área asignada.`)) return;
    } else {
      if (!confirm(`¿Eliminar el área "${name}"?`)) return;
    }
    removeArea(name);
    toast.success('Área eliminada');
  };

  const handleAddMember = () => {
    if (!newMember.name.trim()) { toast.error('El nombre es obligatorio'); return; }
    if (!newMember.area) { toast.error('Selecciona un área'); return; }
    if (!newMember.role) { toast.error('Selecciona un rol'); return; }
    addMember(newMember);
    setNewMember({ name: '', email: '', area: '', role: '' });
    toast.success(`Miembro agregado: ${newMember.name}`);
  };

  const handleEditMember = () => {
    if (!editMemberModal) return;
    if (!editMemberModal.name.trim()) { toast.error('El nombre es obligatorio'); return; }
    updateMember(editMemberModal.id, {
      name: editMemberModal.name,
      email: editMemberModal.email,
      area: editMemberModal.area,
      role: editMemberModal.role
    });
    setEditMemberModal(null);
    toast.success('Miembro actualizado');
  };

  const handleRemoveMember = (id: string, name: string) => {
    if (!confirm(`¿Eliminar a "${name}" del semillero? Esta acción no se puede deshacer.`)) return;
    removeMember(id);
    toast.success('Miembro eliminado');
  };

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader 
        title="Panel de Administración" 
        subtitle="Configura la estructura real del semillero y gestiona el personal" 
        color="brand-red"
        icon={<Settings size={32} />}
      />

      {/* Areas Section */}
      <div className="card mb-8 shadow-sm border-brand-yellow/20">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-[20px] bg-orange-100 dark:bg-orange-950/80 text-orange-600 dark:text-orange-400 flex items-center justify-center animate-bounce shadow-md">
            <Briefcase size={26} className="drop-shadow-sm" />
          </div>
          <div className="text-[18px] font-black text-[var(--theme-txt)] tracking-tight">
            Módulo 1 — Áreas del Semillero
          </div>
        </div>
        <div className="text-xs text-muted mb-5">Crea, edita y elimina las áreas que componen el semillero.</div>
        
        <div className="flex gap-3 items-end mb-5 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="form-label">Nueva Área</label>
            <input 
              type="text" 
              className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm bg-transparent outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium"
              placeholder="Ej: Investigación, Comunicaciones..." 
              value={newArea}
              onChange={e => setNewArea(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddArea()}
            />
          </div>
          <button className="btn-primary" onClick={handleAddArea}>+ Agregar Área</button>
        </div>

        <div className="flex flex-wrap gap-2">
          {areas.length === 0 ? <div className="text-[13px] text-muted py-2">Aún no hay áreas creadas.</div> : areas.map(a => (
            <span key={a} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-brand-blue/10 text-brand-blue dark:text-blue-400 border border-transparent hover:border-brand-blue/30 transition-colors">
              {a}
              <div className="flex gap-1 ml-1 border-l border-brand-blue/20 pl-2">
                <button className="text-brand-blue dark:text-blue-400 hover:text-blue-800 transition-colors" onClick={() => setEditAreaModal({ open: true, oldName: a, newName: a })}>✏️</button>
                <button className="text-brand-red hover:text-red-800 transition-colors" onClick={() => handleRemoveArea(a)}>❌</button>
              </div>
            </span>
          ))}
        </div>
      </div>

      {/* Personnel Section */}
      <div className="card shadow-sm border-brand-blue/20">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-[20px] bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center animate-pulse-soft shadow-md">
            <Users size={26} className="drop-shadow-sm" />
          </div>
          <div className="text-[18px] font-black text-[var(--theme-txt)] tracking-tight">
            Módulo 2 — Gestión de Personal
          </div>
        </div>
        <div className="text-xs text-muted mb-5">Ingresa los datos reales de cada integrante del semillero.</div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="form-label">Nombre Completo *</label>
            <input type="text" className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm bg-transparent outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium" placeholder="Nombres y apellidos completos" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Correo Electrónico</label>
            <input type="email" className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm bg-transparent outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium" placeholder="correo@ejemplo.com" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="form-label">Área *</label>
            <select className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm bg-transparent outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium" value={newMember.area} onChange={e => setNewMember({...newMember, area: e.target.value})}>
              <option value="">— Seleccionar Área —</option>
              {areas.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Rol *</label>
            <select className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm bg-transparent outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium" value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value})}>
              <option value="">— Seleccionar Rol —</option>
              <option value="Directora">Directora</option>
              <option value="Coordinador General">Coordinador General</option>
              <option value="Coordinador de Área">Coordinador de Área</option>
              <option value="Miembro">Miembro</option>
            </select>
          </div>
        </div>
        
        <button className="btn-success mb-6" onClick={handleAddMember}>+ Agregar Miembro</button>

        <div className="border-t border-brand-blue/10 pt-6 mt-2">
          <div className="text-[13px] font-semibold mb-3 text-brand-blue/80">
            Personal Registrado <span className="inline-block bg-brand-blue/10 text-brand-blue dark:text-blue-400 px-2 py-0.5 rounded-full ml-1 font-bold">{members.length}</span>
          </div>
          
          <div className="overflow-x-auto">
            {members.length === 0 ? (
              <div className="text-center py-12 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-slate-800 dark:to-slate-900 border border-brand-blue/10 rounded-[24px] mt-4 flex flex-col items-center">
                 <LayoutDashboard size={40} className="text-brand-blue/50 mb-4 animate-float"/>
                 <div className="font-bold text-[14px] text-brand-blue dark:text-blue-400">No hay miembros registrados aún</div>
                 <div className="font-medium text-[12px] text-brand-blue/60">Completa el formulario de arriba para añadir al primer integrante.</div>
              </div>
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead className="bg-brand-blue/5 dark:bg-slate-800 border-b border-brand-blue/20">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Nombre</th>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Correo</th>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Área</th>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Rol</th>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Evaluado</th>
                    <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--theme-bdr)]">
                  {members.map(m => (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3 font-semibold">{m.name}</td>
                      <td className="py-2.5 px-3 text-muted text-[12px]">{m.email || '—'}</td>
                      <td className="py-2.5 px-3">{m.area || <span className="text-muted">Sin área</span>}</td>
                      <td className="py-2.5 px-3"><span className={`inline-block px-2 text-[10px] rounded-full py-0.5 ${roleBadgeClass(m.role)}`}>{m.role}</span></td>
                      <td className="py-2.5 px-3">{m.evaluado ? <span className="text-[var(--color-brand-green)] font-medium text-xs bg-[#e6f4ea] px-2 py-0.5 rounded-full">✓ Sí</span> : <span className="text-[var(--theme-muted)] font-medium text-xs bg-[var(--theme-bdr)] px-2 py-0.5 rounded-full">Pendiente</span>}</td>
                      <td className="py-2.5 px-3 flex gap-2">
                        <button className="btn-edit" onClick={() => setEditMemberModal({ open: true, id: m.id, name: m.name, email: m.email, area: m.area, role: m.role })}>Editar</button>
                        <button className="btn-danger" onClick={() => handleRemoveMember(m.id, m.name)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={editAreaModal.open} onClose={() => setEditAreaModal({...editAreaModal, open: false})} title="Editar Área" subtitle="Modifica el nombre del área. Los miembros asignados se actualizarán automáticamente.">
        <div className="mb-4">
          <label className="form-label">Nombre del Área</label>
          <input type="text" className="w-full p-2.5 border border-brand-blue/20 rounded-lg text-sm focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all font-medium" value={editAreaModal.newName} onChange={e => setEditAreaModal({...editAreaModal, newName: e.target.value})} />
        </div>
        <div className="flex justify-end gap-3">
          <button className="btn-outline border-brand-blue/20 text-brand-blue dark:text-blue-400" onClick={() => setEditAreaModal({...editAreaModal, open: false})}>Cancelar</button>
          <button className="btn-primary" onClick={handleEditArea}>Guardar cambio</button>
        </div>
      </Modal>

      {editMemberModal && (
        <Modal isOpen={true} onClose={() => setEditMemberModal(null)} title="Editar Miembro" subtitle="Modifica los datos del miembro seleccionado.">
          <div className="space-y-4 mb-5">
            <div>
              <label className="form-label">Nombre Completo</label>
              <input type="text" className="w-full p-2.5 border border-brand-blue/20 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all rounded-lg text-sm font-medium" value={editMemberModal.name} onChange={e => setEditMemberModal({...editMemberModal, name: e.target.value})} />
            </div>
            <div>
              <label className="form-label">Correo Electrónico</label>
              <input type="email" className="w-full p-2.5 border border-brand-blue/20 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all rounded-lg text-sm font-medium" value={editMemberModal.email} onChange={e => setEditMemberModal({...editMemberModal, email: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Área</label>
                <select className="w-full p-2.5 border border-brand-blue/20 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all rounded-lg text-sm bg-transparent font-medium" value={editMemberModal.area} onChange={e => setEditMemberModal({...editMemberModal, area: e.target.value})}>
                  {areas.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Rol</label>
                <select className="w-full p-2.5 border border-brand-blue/20 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all rounded-lg text-sm bg-transparent font-medium" value={editMemberModal.role} onChange={e => setEditMemberModal({...editMemberModal, role: e.target.value})}>
                  <option value="Directora">Directora</option>
                  <option value="Coordinador General">Coordinador General</option>
                  <option value="Coordinador de Área">Coordinador de Área</option>
                  <option value="Miembro">Miembro</option>
                </select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button className="btn-outline" onClick={() => setEditMemberModal(null)}>Cancelar</button>
            <button className="btn-primary" onClick={handleEditMember}>Guardar cambios</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
