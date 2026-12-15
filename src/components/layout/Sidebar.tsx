// @ts-nocheck
import React from 'react';
import { NavLink, useNavigate } from '@/lib/router-compat';
import { Lock, CheckCircle2, LogOut, FolderOpen, Library, Archive, ChevronsUpDown, AlertTriangle } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { useAuthContext } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { courseDocumentsPath, courseLibraryPath, courseMaterialsPath, courseModulePath } from '../../lib/navigation';
import { COURSE_ACCENT, tierGrants } from '../../lib/courses';
import { courseLogo } from '../../lib/branding';
import { enrolledCourses, enrollmentForCourse } from '../../lib/enrollments';
import { flowAccessUntil } from '../../lib/flows';
import { TariffBadge } from '../aa/TariffBadge';
import { TelegramButton } from '../aa/TelegramButton';
import { Tariff } from '../../lib/types';

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { getModuleProgress, getModuleAccess } = useProgress();
  const { user, logout } = useAuthContext();
  const { course, modules, tariff: courseTariff, flow } = useCourse();
  const navigate = useNavigate();
  const initial = (user?.full_name || user?.email || 'U').charAt(0).toUpperCase();
  // Tariful afișat e cel de la cursul curent, nu cel vechi de pe profil.
  const tariff = (courseTariff || user?.tariff || 'student') as Tariff;
  // Comutatorul de curs apare doar dacă elevul chiar are unde comuta.
  const canSwitchCourse = (user?.role === 'admin') || enrolledCourses(user?.enrollments).length > 1;
  const accent = COURSE_ACCENT[course?.accent || 'accent'];
  // Fluxul și fereastra de acces: elevul trebuie să știe în ce grupă de livrare e
  // și până când are acces, nu să afle într-o dimineață că nu mai poate intra.
  const enrollment = course ? enrollmentForCourse(user?.enrollments, course.id) : null;
  const accessUntil = enrollment?.access_until
    ? new Date(`${enrollment.access_until}T23:59:59+03:00`)
    : flowAccessUntil(flow);
  const daysLeft = accessUntil
    ? Math.ceil((accessUntil.getTime() - Date.now()) / 86400000)
    : null;

  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--border)',
    }}>
      {/* Logo — varianta oficială a programului curent (START / BUSINESS). */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {courseLogo(course?.id) ? (
            <img
              src={courseLogo(course?.id)!}
              alt={course?.shortTitle || 'Arhitectura Afacerii'}
              style={{
                width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0,
                boxShadow: '0 2px 8px rgba(26,92,56,0.4)',
              }}
            />
          ) : (
            <div style={{
              width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #1A5C38, #0f3d22)',
              boxShadow: '0 2px 8px rgba(26,92,56,0.4)',
            }}>
              <span className="font-aboreto" style={{ fontSize: 11, color: '#C4F0E4', letterSpacing: 1 }}>AA</span>
            </div>
          )}
          <div>
            <div className="font-aboreto" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--fg)', lineHeight: 1.3 }}>ARHITECTURA</div>
            <div className="font-aboreto" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--fg-3)', lineHeight: 1.3 }}>AFACERII</div>
          </div>
        </div>

        {/* Cursul curent + comutator. Fără asta, un elev cu două programe nu are
            de unde ști în care se află. */}
        {course && (
          canSwitchCourse ? (
            <NavLink
              to="/cursuri"
              onClick={onClose}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                marginTop: 12, padding: '6px 9px', borderRadius: 8, textDecoration: 'none',
                background: accent.dim, border: '1px solid var(--border)',
              }}
              title="Schimbă programul"
            >
              <span style={{ fontSize: 11, fontWeight: 600, color: accent.fg, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {course.shortTitle}{flow ? ` · ${flow.name.replace(/ · .*$/, '')}` : ''}
              </span>
              <ChevronsUpDown size={12} style={{ color: 'var(--fg-3)', flexShrink: 0 }} />
            </NavLink>
          ) : (
            <div style={{
              marginTop: 12, padding: '6px 9px', borderRadius: 8,
              background: accent.dim, border: '1px solid var(--border)',
              fontSize: 11, fontWeight: 600, color: accent.fg,
            }}>
              {course.shortTitle}{flow ? ` · ${flow.name.replace(/ · .*$/, '')}` : ''}
            </div>
          )
        )}

        {/* Avertisment de expirare, doar în ultimele două săptămâni. Mai devreme ar fi
            zgomot; mai târziu, o surpriză neplăcută. */}
        {daysLeft !== null && daysLeft <= 14 && (
          <div style={{
            marginTop: 8, padding: '5px 9px', borderRadius: 8, fontSize: 10.5, lineHeight: 1.45,
            background: daysLeft <= 3 ? 'var(--error-dim)' : 'var(--warn-dim)',
            color: daysLeft <= 3 ? 'var(--error)' : 'var(--warn)',
            border: '1px solid var(--border)',
          }}>
            {daysLeft > 0
              ? `Acces încă ${daysLeft} ${daysLeft === 1 ? 'zi' : 'zile'}`
              : 'Accesul s-a încheiat'}
          </div>
        )}
      </div>

      {/* Module nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
        {/* Documents link */}
        <NavLink
          to={courseDocumentsPath(course)}
          onClick={onClose}
          style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 10px', borderRadius: 8, marginBottom: 8,
            background: isActive ? 'rgba(201,169,110,0.1)' : 'transparent',
            border: isActive ? '1px solid rgba(201,169,110,0.22)' : '1px solid transparent',
            transition: 'all 0.15s', textDecoration: 'none',
          })}
        >
          {({ isActive }) => (
            <>
              <div style={{
                width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                background: isActive ? 'rgba(201,169,110,0.15)' : 'var(--bg-3)',
                border: `1px solid ${isActive ? 'rgba(201,169,110,0.3)' : 'var(--border)'}`,
              }}>
                <FolderOpen size={11} style={{ color: isActive ? 'var(--gold, #C9A96E)' : 'var(--fg-3)' }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--gold, #C9A96E)' : 'var(--fg-2)' }}>
                Documente
              </span>
            </>
          )}
        </NavLink>

        {/* Library — Arhitect only */}
        {tierGrants(course?.id, tariff, 'library') && (
          <NavLink
            to={courseLibraryPath(course)}
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '7px 10px', borderRadius: 8, marginBottom: 8,
              background: isActive ? 'rgba(201,169,110,0.1)' : 'transparent',
              border: isActive ? '1px solid rgba(201,169,110,0.22)' : '1px solid transparent',
              transition: 'all 0.15s', textDecoration: 'none',
            })}
          >
            {({ isActive }) => (
              <>
                <div style={{
                  width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: isActive ? 'rgba(201,169,110,0.15)' : 'var(--bg-3)',
                  border: `1px solid ${isActive ? 'rgba(201,169,110,0.3)' : 'var(--border)'}`,
                }}>
                  <Library size={11} style={{ color: isActive ? 'var(--gold, #C9A96E)' : 'var(--fg-3)' }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--gold, #C9A96E)' : 'var(--fg-2)' }}>
                  Biblioteca
                </span>
                <span style={{
                  marginLeft: 'auto', fontSize: 8, fontWeight: 700, letterSpacing: '0.1em',
                  color: 'var(--gold, #C9A96E)', background: 'rgba(201,169,110,0.12)',
                  padding: '2px 6px', borderRadius: 99, textTransform: 'uppercase',
                }}>
                  Bonus
                </span>
              </>
            )}
          </NavLink>
        )}


        {/* Materialele mele */}
        <NavLink
          to={courseMaterialsPath(course)}
          onClick={onClose}
          style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 10px', borderRadius: 8, marginBottom: 12,
            background: isActive ? 'var(--accent-dim)' : 'transparent',
            border: isActive ? '1px solid rgba(196,240,228,0.2)' : '1px solid transparent',
            transition: 'all 0.15s', textDecoration: 'none',
          })}
        >
          {({ isActive }) => (
            <>
              <div style={{
                width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                background: isActive ? 'var(--accent-dim)' : 'var(--bg-3)',
                border: `1px solid ${isActive ? 'rgba(196,240,228,0.3)' : 'var(--border)'}`,
              }}>
                <Archive size={11} style={{ color: isActive ? 'var(--accent)' : 'var(--fg-3)' }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--fg)' : 'var(--fg-2)' }}>
                Materialele mele
              </span>
            </>
          )}
        </NavLink>


        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-3)', padding: '4px 8px 8px' }}>
          Curriculum
        </div>
        {modules.map((mod, idx) => {
          const progress = getModuleProgress(mod.id);
          const access = getModuleAccess(idx);
          const locked = access.locked;
          const pending = !locked && access.warning ? access.warning.items.length : 0;
          const done = progress === 100;
          return (
            <NavLink
              key={mod.id}
              to={courseModulePath(course, mod.id)}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '7px 10px', borderRadius: 8, marginBottom: 2,
                cursor: locked ? 'not-allowed' : 'pointer',
                opacity: locked ? 0.45 : 1,
                pointerEvents: locked ? 'none' : 'auto',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                border: isActive ? '1px solid rgba(196,240,228,0.18)' : '1px solid transparent',
                transition: 'all 0.15s',
                textDecoration: 'none',
              })}
            >
              {({ isActive }) => (
                <>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    background: done ? 'rgba(74,222,128,0.15)' : isActive ? 'var(--accent-dim)' : 'var(--bg-3)',
                    border: `1px solid ${done ? 'rgba(74,222,128,0.3)' : isActive ? 'rgba(196,240,228,0.25)' : 'var(--border)'}`,
                  }}>
                    {locked ? (
                      <Lock size={10} style={{ color: 'var(--fg-3)' }} />
                    ) : done ? (
                      <CheckCircle2 size={11} style={{ color: 'var(--ok)' }} />
                    ) : (
                      <span className="font-aboreto" style={{ fontSize: 9, color: isActive ? 'var(--accent)' : 'var(--fg-3)', lineHeight: 1 }}>
                        {idx}
                      </span>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--fg)' : 'var(--fg-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {mod.title}
                    </div>
                    {!locked && progress > 0 && (
                      <div style={{ height: 2, background: 'var(--border)', borderRadius: 1, marginTop: 3 }}>
                        <div style={{ height: '100%', width: `${progress}%`, background: done ? 'var(--ok)' : 'var(--accent)', borderRadius: 1, transition: 'width 0.6s ease' }} />
                      </div>
                    )}
                  </div>
                  {pending > 0 && (
                    <span
                      title={`${pending} ${pending === 1 ? 'cerință restantă' : 'cerințe restante'} din modulele anterioare`}
                      aria-label={`${pending} ${pending === 1 ? 'cerință restantă' : 'cerințe restante'} din modulele anterioare`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0, fontSize: 10, fontWeight: 700, color: 'var(--gold)' }}
                    >
                      <AlertTriangle size={11} />{pending}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Telegram */}
      <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)' }}>
        <TelegramButton compact />
      </div>

      {/* User footer */}
      <div style={{ padding: '10px 8px 12px', borderTop: '1px solid var(--border)' }}>
        <div style={{ padding: '8px 10px', borderRadius: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #1A5C38, #0f3d22)', color: '#C4F0E4', fontSize: 11, fontWeight: 700, flexShrink: 0,
            }}>
              {initial}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--fg)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.full_name || 'Utilizator'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--fg-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
            <button
              onClick={async () => { await logout(); navigate('/login'); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-3)', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center', transition: 'color 0.15s', flexShrink: 0 }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--error)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}
            >
              <LogOut size={14} />
            </button>
          </div>
          <TariffBadge tariff={tariff} courseId={course?.id} compact />
        </div>
      </div>
    </div>
  );
};
