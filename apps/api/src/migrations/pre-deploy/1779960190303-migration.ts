/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { MigrationInterface, QueryRunner } from 'typeorm'

export class Migration1779960190303 implements MigrationInterface {
  name = 'Migration1779960190303'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "region" ADD "storageRegion" character varying`)
    await queryRunner.query(`ALTER TABLE "volume" ADD "regionId" character varying`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "volume" DROP COLUMN "regionId"`)
    await queryRunner.query(`ALTER TABLE "region" DROP COLUMN "storageRegion"`)
  }
}
