import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ModulePage, ModuleTabs, ModuleTab, AppButton, AppCard, ArchiveConfirmDialog } from '@shared/ui'
import { usePermissions, useUrlTab } from '@shared/hooks'
import type { UserData } from '@shared/types/generated'
import { archivableSource } from '@shared/lib'
import { useUsersPage } from '../hooks/useUsersPage'
import { useUsersArchived } from '../hooks/useUsersArchived'
import { UsersTable } from './Admin/UsersTable'
import { StaffUserDialog } from './Admin/StaffUserDialog'
import { RolesTab } from './Admin/RolesTab'

const TABS = ['users', 'roles', 'configuracion'] as const

/**
 * `configuracion` é um slot: a aba Configuración hospeda submódulos de OUTRAS
 * features (hoje Certificados), e feature não importa feature (lei 6). Quem
 * compõe é a camada `app/`, que também decide se o usuário a enxerga.
 */
export function AdministracionPage({ configuracion }: { configuracion?: ReactNode }) {
  const { t } = useTranslation()
  const { can } = usePermissions()
  const canManage = can('identity.access.manage')
  const page = useUsersPage()
  const usersArchived = useUsersArchived()
  const [toArchive, setToArchive] = useState<UserData | null>(null)
  // A fonte da tela é uma escolha só, não quatro (D-52).
  const fonte = archivableSource(page, usersArchived)
  // As abas visíveis dependem de permissão e do slot; a ordem do JSX segue `TABS`.
  const { index, setTab } = useUrlTab(
    TABS,
    TABS.filter((name) => (name === 'roles' ? canManage : name === 'configuracion' ? Boolean(configuracion) : true)),
  )

  return (
    <ModulePage title={t('module.administracion.title')} description={t('module.administracion.description')}>
      <AppCard>
        <ModuleTabs scrollable activeIndex={index} onTabChange={(e) => setTab(e.index)}>
          <ModuleTab header={t('admin.tabUsers')} icon="users">
            <UsersTable
              users={fonte.items}
              loading={fonte.loading}
              error={fonte.error}
              onRetry={fonte.refetch}
              mode={usersArchived.mode}
              onModeChange={usersArchived.setMode}
              onArchive={setToArchive}
              onRestore={(u) => u.id != null && usersArchived.restore(u.id)}
              busy={usersArchived.restoring || usersArchived.archiving}
              onView={page.openView}
              actions={
                canManage
                  ? <AppButton variant="primary" label={t('admin.new')} icon="userAdd" onClick={page.openCreate} />
                  : undefined
              }
            />
          </ModuleTab>
          {canManage && (
            <ModuleTab header={t('admin.tabRoles')} icon="roles">
              <RolesTab />
            </ModuleTab>
          )}
          {configuracion && <ModuleTab header={t('admin.tabConfiguracion')} icon="sliders">{configuracion}</ModuleTab>}
        </ModuleTabs>
      </AppCard>

      {page.dialog && (
        <StaffUserDialog
          visible
          mode={page.dialog.mode}
          user={page.dialog.entity}
          canManage={canManage}
          onHide={page.close}
          onEdit={page.startEdit}
        />
      )}

      {/* Restaurar NÃO pede confirmação: não é destrutivo (molde D9). */}
      <ArchiveConfirmDialog
        target={toArchive}
        name={toArchive ? toArchive.name : ''}
        pending={usersArchived.archiving}
        error={usersArchived.archiveError}
        onArchive={usersArchived.archive}
        onCancel={() => {
          usersArchived.resetArchiveError()
          setToArchive(null)
        }}
      />
    </ModulePage>
  )
}
