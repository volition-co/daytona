/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { useSelectedOrganization } from '@/hooks/useSelectedOrganization'
import { NotificationSocketProvider } from '@/providers/NotificationSocketProvider'
import { OrganizationsProvider } from '@/providers/OrganizationsProvider'
import { SelectedOrganizationProvider } from '@/providers/SelectedOrganizationProvider'
import { UserOrganizationInvitationsProvider } from '@/providers/UserOrganizationInvitationsProvider'
import { initPylon } from '@/vendor/pylon'
import { OrganizationRolePermissionsEnum, OrganizationUserRoleEnum } from '@daytona/api-client'
import { useFeatureFlagEnabled, usePostHog } from 'posthog-js/react'
import React, { Suspense, useEffect } from 'react'
import { useAuth } from 'react-oidc-context'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { BannerProvider } from './components/Banner'
import { CommandPaletteProvider } from './components/CommandPalette'
import LoadingFallback from './components/LoadingFallback'
import { Button } from './components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog'
import { DAYTONA_DOCS_URL, DAYTONA_SLACK_URL } from './constants/ExternalLinks'
import { FeatureFlags } from './enums/FeatureFlags'
import { RoutePath, getRouteSubPath, trimLeadingSlash } from './enums/RoutePath'
import { useConfig } from './hooks/useConfig'
import Dashboard from './pages/Dashboard'
import LandingPage from './pages/LandingPage'
import Logout from './pages/Logout'
import NotFound from './pages/NotFound'

import { ApiProvider } from './providers/ApiProvider'
import { RegionsProvider } from './providers/RegionsProvider'
import { SvixProvider } from './providers/SvixProvider'
import * as routeModules from './routes'

// Simple redirection components for external URLs
const DocsRedirect = () => {
  React.useEffect(() => {
    window.open(DAYTONA_DOCS_URL, '_blank')
    window.location.href = RoutePath.DASHBOARD
  }, [])
  return null
}

const SlackRedirect = () => {
  React.useEffect(() => {
    window.open(DAYTONA_SLACK_URL, '_blank')
    window.location.href = RoutePath.DASHBOARD
  }, [])
  return null
}

function AppRoot() {
  const config = useConfig()
  const location = useLocation()
  const posthog = usePostHog()

  const { error: authError, isAuthenticated, user, signoutRedirect } = useAuth()

  useEffect(() => {
    if (isAuthenticated && user && posthog?.get_distinct_id() !== user.profile.sub) {
      posthog?.identify(user.profile.sub, {
        email: user.profile.email,
        name: user.profile.name,
      })
    }
    if (import.meta.env.PROD && config.pylonAppId && isAuthenticated && user) {
      initPylon(config.pylonAppId, {
        chat_settings: {
          app_id: config.pylonAppId,
          email: user.profile.email || '',
          name: user.profile.name || '',
          avatar_url: user.profile.picture,
          email_hash: user.profile?.email_hash as string | undefined,
        },
      })
    }
  }, [isAuthenticated, user, posthog, config.pylonAppId])

  // Hack for tracking PostHog pageviews in SPAs
  useEffect(() => {
    if (import.meta.env.PROD) {
      posthog?.capture('$pageview', {
        $current_url: window.location.href,
      })
    }
  }, [location, posthog])

  if (authError) {
    return (
      <Dialog open>
        <DialogContent className="[&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Authentication Error</DialogTitle>
            <DialogDescription>{authError.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => signoutRedirect()}>Go Back</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return <Outlet />
}

function DashboardRoute() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ApiProvider>
        <OrganizationsProvider>
          <SelectedOrganizationProvider>
            <RegionsProvider>
              <UserOrganizationInvitationsProvider>
                <NotificationSocketProvider>
                  <CommandPaletteProvider>
                    <BannerProvider>
                      <Dashboard />
                    </BannerProvider>
                  </CommandPaletteProvider>
                </NotificationSocketProvider>
              </UserOrganizationInvitationsProvider>
            </RegionsProvider>
          </SelectedOrganizationProvider>
        </OrganizationsProvider>
      </ApiProvider>
    </Suspense>
  )
}

function DashboardIndexRedirect() {
  const location = useLocation()

  return <Navigate to={`${getRouteSubPath(RoutePath.SANDBOXES)}${location.search}`} replace />
}

function NonPersonalOrganizationPageWrapper({ children }: { children: React.ReactNode }) {
  const { selectedOrganization } = useSelectedOrganization()

  if (selectedOrganization?.personal) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return children
}

function OwnerAccessOrganizationPageWrapper({ children }: { children: React.ReactNode }) {
  const { authenticatedUserOrganizationMember } = useSelectedOrganization()

  if (authenticatedUserOrganizationMember?.role !== OrganizationUserRoleEnum.OWNER) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return children
}

function RequiredPermissionsOrganizationPageWrapper({
  children,
  requiredPermissions,
}: {
  children: React.ReactNode
  requiredPermissions: OrganizationRolePermissionsEnum[]
}) {
  const { authenticatedUserHasPermission } = useSelectedOrganization()

  if (!requiredPermissions.every((permission) => authenticatedUserHasPermission(permission))) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return children
}

function RequiredFeatureFlagWrapper({ children, flagKey }: { children: React.ReactNode; flagKey: FeatureFlags }) {
  const flagEnabled = useFeatureFlagEnabled(flagKey)

  if (!flagEnabled) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return children
}

function OwnerAccessOrganizationOutlet() {
  return (
    <OwnerAccessOrganizationPageWrapper>
      <Outlet />
    </OwnerAccessOrganizationPageWrapper>
  )
}

function RequiredPermissionsOrganizationOutlet({
  requiredPermissions,
}: {
  requiredPermissions: OrganizationRolePermissionsEnum[]
}) {
  return (
    <RequiredPermissionsOrganizationPageWrapper requiredPermissions={requiredPermissions}>
      <Outlet />
    </RequiredPermissionsOrganizationPageWrapper>
  )
}

function RequiredFeatureFlagOutlet({ flagKey }: { flagKey: FeatureFlags }) {
  return (
    <RequiredFeatureFlagWrapper flagKey={flagKey}>
      <Outlet />
    </RequiredFeatureFlagWrapper>
  )
}

function BillingEnabledOutlet() {
  const config = useConfig()

  if (!config.billingApiUrl) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return <Outlet />
}

function BillingOwnerAccessOutlet() {
  const config = useConfig()

  if (!config.billingApiUrl) {
    return <Navigate to={RoutePath.DASHBOARD} replace />
  }

  return (
    <OwnerAccessOrganizationPageWrapper>
      <Outlet />
    </OwnerAccessOrganizationPageWrapper>
  )
}

function RunnersAccessOutlet() {
  return (
    <RequiredFeatureFlagWrapper flagKey={FeatureFlags.ORGANIZATION_INFRASTRUCTURE}>
      <RequiredPermissionsOrganizationPageWrapper requiredPermissions={[OrganizationRolePermissionsEnum.READ_RUNNERS]}>
        <Outlet />
      </RequiredPermissionsOrganizationPageWrapper>
    </RequiredFeatureFlagWrapper>
  )
}

function WebhooksOutlet() {
  return (
    <SvixProvider>
      <Outlet />
    </SvixProvider>
  )
}

const router = createBrowserRouter([
  {
    path: RoutePath.LANDING,
    element: <AppRoot />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: trimLeadingSlash(RoutePath.LOGOUT), element: <Logout /> },
      { path: trimLeadingSlash(RoutePath.DOCS), element: <DocsRedirect /> },
      { path: trimLeadingSlash(RoutePath.SLACK), element: <SlackRedirect /> },
      {
        path: trimLeadingSlash(RoutePath.DASHBOARD),
        element: <DashboardRoute />,
        children: [
          { index: true, element: <DashboardIndexRedirect /> },
          { path: getRouteSubPath(RoutePath.KEYS), lazy: routeModules.Keys.lazy },
          { path: getRouteSubPath(RoutePath.SANDBOXES), lazy: routeModules.Sandboxes.lazy },
          { path: getRouteSubPath(RoutePath.SANDBOX_DETAILS), lazy: routeModules.SandboxDetails.lazy },
          { path: getRouteSubPath(RoutePath.SNAPSHOTS), lazy: routeModules.Snapshots.lazy },
          { path: getRouteSubPath(RoutePath.REGISTRIES), lazy: routeModules.Registries.lazy },
          {
            path: getRouteSubPath(RoutePath.VOLUMES),
            element: (
              <RequiredPermissionsOrganizationOutlet
                requiredPermissions={[OrganizationRolePermissionsEnum.READ_VOLUMES]}
              />
            ),
            children: [{ index: true, lazy: routeModules.Volumes.lazy }],
          },
          {
            path: getRouteSubPath(RoutePath.LIMITS),
            element: <OwnerAccessOrganizationOutlet />,
            children: [{ index: true, lazy: routeModules.Limits.lazy }],
          },
          {
            path: getRouteSubPath(RoutePath.BILLING_SPENDING),
            element: <BillingOwnerAccessOutlet />,
            children: [{ index: true, lazy: routeModules.Spending.lazy }],
          },
          {
            path: getRouteSubPath(RoutePath.BILLING_WALLET),
            element: <BillingOwnerAccessOutlet />,
            children: [{ index: true, lazy: routeModules.Wallet.lazy }],
          },
          {
            path: getRouteSubPath(RoutePath.EMAIL_VERIFY),
            element: <BillingEnabledOutlet />,
            children: [{ index: true, lazy: routeModules.EmailVerify.lazy }],
          },
          { path: getRouteSubPath(RoutePath.MEMBERS), lazy: routeModules.OrganizationMembers.lazy },
          {
            path: getRouteSubPath(RoutePath.AUDIT_LOGS),
            element: (
              <RequiredPermissionsOrganizationOutlet
                requiredPermissions={[OrganizationRolePermissionsEnum.READ_AUDIT_LOGS]}
              />
            ),
            children: [{ index: true, lazy: routeModules.AuditLogs.lazy }],
          },
          { path: getRouteSubPath(RoutePath.SETTINGS), lazy: routeModules.OrganizationSettings.lazy },
          {
            path: getRouteSubPath(RoutePath.REGIONS),
            element: <RequiredFeatureFlagOutlet flagKey={FeatureFlags.ORGANIZATION_INFRASTRUCTURE} />,
            children: [{ index: true, lazy: routeModules.Regions.lazy }],
          },
          {
            path: getRouteSubPath(RoutePath.RUNNERS),
            element: <RunnersAccessOutlet />,
            children: [{ index: true, lazy: routeModules.Runners.lazy }],
          },
          { path: getRouteSubPath(RoutePath.ACCOUNT_SETTINGS), lazy: routeModules.AccountSettings.lazy },
          { path: getRouteSubPath(RoutePath.USER_INVITATIONS), lazy: routeModules.UserOrganizationInvitations.lazy },
          { path: getRouteSubPath(RoutePath.ONBOARDING), lazy: routeModules.Onboarding.lazy },
          { path: getRouteSubPath(RoutePath.PLAYGROUND), lazy: routeModules.Playground.lazy },
          {
            path: getRouteSubPath(RoutePath.WEBHOOKS),
            element: <WebhooksOutlet />,
            children: [
              { index: true, lazy: routeModules.Webhooks.lazy },
              { path: ':endpointId', lazy: routeModules.WebhookEndpointDetails.lazy },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} fallbackElement={<LoadingFallback />} />
}

export default App
