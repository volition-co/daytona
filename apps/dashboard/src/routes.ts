/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { useConfig } from '@/hooks/useConfig'
import { createElement, type ComponentType } from 'react'

type LazyRouteModule = {
  Component: ComponentType<any>
}

type PageModule<TComponent extends ComponentType<any> = ComponentType<any>> = {
  default: TComponent
}

type LazyRouteOptions<TComponent extends ComponentType<any>> = {
  resolveComponent?: (Component: TComponent) => ComponentType<any>
}

export type PreloadableRoute = {
  lazy: () => Promise<LazyRouteModule>
  preload: () => Promise<LazyRouteModule>
}

function createLazyRoute<TComponent extends ComponentType<any>>(
  loadModule: () => Promise<PageModule<TComponent>>,
  options: LazyRouteOptions<TComponent> = {},
): PreloadableRoute {
  let routePromise: Promise<LazyRouteModule> | null = null

  const load = () => {
    routePromise ??= loadModule()
      .then((module) => ({
        Component: options.resolveComponent?.(module.default) ?? module.default,
      }))
      .catch((error) => {
        routePromise = null
        throw error
      })

    return routePromise
  }

  return {
    lazy: load,
    preload: load,
  }
}

type AccountSettingsProps = {
  linkedAccountsEnabled: boolean
}

function resolveAccountSettingsRoute(Component: ComponentType<AccountSettingsProps>) {
  return function AccountSettingsRoute() {
    const config = useConfig()

    return createElement(Component, { linkedAccountsEnabled: config.linkedAccountsEnabled })
  }
}

export const AccountSettings = createLazyRoute(() => import('@/pages/AccountSettings'), {
  resolveComponent: resolveAccountSettingsRoute,
})
export const AuditLogs = createLazyRoute(() => import('@/pages/AuditLogs'))
export const EmailVerify = createLazyRoute(() => import('@/pages/EmailVerify'))
export const Keys = createLazyRoute(() => import('@/pages/Keys'))
export const Limits = createLazyRoute(() => import('@/pages/Limits'))
export const Onboarding = createLazyRoute(() => import('@/pages/Onboarding'))
export const OrganizationMembers = createLazyRoute(() => import('@/pages/OrganizationMembers'))
export const OrganizationSettings = createLazyRoute(() => import('@/pages/OrganizationSettings'))
export const Playground = createLazyRoute(() => import('@/pages/Playground'))
export const Regions = createLazyRoute(() => import('@/pages/Regions'))
export const Registries = createLazyRoute(() => import('@/pages/Registries'))
export const Runners = createLazyRoute(() => import('@/pages/Runners'))
export const SandboxDetails = createLazyRoute(() => import('@/components/sandboxes/SandboxDetails'))
export const Sandboxes = createLazyRoute(() => import('@/pages/Sandboxes'))
export const Snapshots = createLazyRoute(() => import('@/pages/Snapshots'))
export const Spending = createLazyRoute(() => import('@/pages/Spending'))
export const UserOrganizationInvitations = createLazyRoute(() => import('@/pages/UserOrganizationInvitations'))
export const Volumes = createLazyRoute(() => import('@/pages/Volumes'))
export const Wallet = createLazyRoute(() => import('@/pages/Wallet'))
export const WebhookEndpointDetails = createLazyRoute(() => import('@/pages/WebhookEndpointDetails'))
export const Webhooks = createLazyRoute(() => import('@/pages/Webhooks'))
