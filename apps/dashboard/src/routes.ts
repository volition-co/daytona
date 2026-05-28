/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { lazyWithPreload } from '@/lib/lazy'

export const AccountSettings = lazyWithPreload(() => import('@/pages/AccountSettings'))
export const AuditLogs = lazyWithPreload(() => import('@/pages/AuditLogs'))
export const EmailVerify = lazyWithPreload(() => import('@/pages/EmailVerify'))
export const Keys = lazyWithPreload(() => import('@/pages/Keys'))
export const Limits = lazyWithPreload(() => import('@/pages/Limits'))
export const Onboarding = lazyWithPreload(() => import('@/pages/Onboarding'))
export const OrganizationMembers = lazyWithPreload(() => import('@/pages/OrganizationMembers'))
export const OrganizationSettings = lazyWithPreload(() => import('@/pages/OrganizationSettings'))
export const Playground = lazyWithPreload(() => import('@/pages/Playground'))
export const Regions = lazyWithPreload(() => import('@/pages/Regions'))
export const Registries = lazyWithPreload(() => import('@/pages/Registries'))
export const Runners = lazyWithPreload(() => import('@/pages/Runners'))
export const SandboxDetails = lazyWithPreload(() => import('@/components/sandboxes/SandboxDetails'))
export const Sandboxes = lazyWithPreload(() => import('@/pages/Sandboxes'))
export const Snapshots = lazyWithPreload(() => import('@/pages/Snapshots'))
export const Spending = lazyWithPreload(() => import('@/pages/Spending'))
export const UserOrganizationInvitations = lazyWithPreload(() => import('@/pages/UserOrganizationInvitations'))
export const Volumes = lazyWithPreload(() => import('@/pages/Volumes'))
export const Wallet = lazyWithPreload(() => import('@/pages/Wallet'))
export const WebhookEndpointDetails = lazyWithPreload(() => import('@/pages/WebhookEndpointDetails'))
export const Webhooks = lazyWithPreload(() => import('@/pages/Webhooks'))
