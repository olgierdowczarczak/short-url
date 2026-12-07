import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserToLinks1795858692824 implements MigrationInterface {
  name = 'AddUserToLinks1795858692824';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Existing links have no owner and cannot satisfy NOT NULL; dev data only.
    await queryRunner.query(`DELETE FROM "links"`);
    await queryRunner.query(
      `ALTER TABLE "links" ADD "user_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9f8dea86e48a7216c4f5369c1e" ON "links"  ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "links" ADD CONSTRAINT "FK_9f8dea86e48a7216c4f5369c1e4" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "links" DROP CONSTRAINT "FK_9f8dea86e48a7216c4f5369c1e4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9f8dea86e48a7216c4f5369c1e"`,
    );
    await queryRunner.query(`ALTER TABLE "links" DROP COLUMN "user_id"`);
  }
}
