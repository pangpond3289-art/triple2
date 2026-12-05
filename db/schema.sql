-- ============================================================
-- ระบบบันทึกค่าแรงพนักงาน (triple2)
-- MySQL / MariaDB schema
--
-- วิธีใช้:
--   1) เปิด phpMyAdmin -> เลือกฐานข้อมูล triple2 -> แท็บ SQL
--   2) วางไฟล์นี้แล้วกด Run
--   3) หรือ Import ไฟล์ db/schema.sql เข้า database triple2
--
-- หมายเหตุ: ไฟล์นี้ไม่มี DROP TABLE เพื่อป้องกันข้อมูลหายเมื่อรันซ้ำ
-- ============================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `triple2`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `triple2`;

-- ------------------------------------------------------------
-- ตารางพนักงาน
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `employees` (
  `id`              VARCHAR(36)   NOT NULL,
  `nickname`        VARCHAR(100)  NOT NULL,
  `full_name`       VARCHAR(255)  NOT NULL DEFAULT '',
  `position`        VARCHAR(150)  NOT NULL DEFAULT '',
  `id_card`         VARCHAR(20)   NULL DEFAULT NULL,
  `bkk_daily`       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `upcountry_daily` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `created_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_employees_nickname` (`nickname`),
  UNIQUE KEY `uq_employees_id_card` (`id_card`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- ตารางบันทึกงาน / OT
-- 1 พนักงาน ต่อ 1 วัน มีได้เพียงแถวเดียว (upsert)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `work_logs` (
  `id`            VARCHAR(36)   NOT NULL,
  `emp_id`        VARCHAR(36)   NOT NULL,
  `work_date`     DATE          NOT NULL,
  `location`      ENUM('bkk','upcountry')      NOT NULL DEFAULT 'bkk',
  `normal_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `ot_amount`     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `note`          VARCHAR(500)  NOT NULL DEFAULT '',
  `work_type`     ENUM('full','half','none')   NOT NULL DEFAULT 'full',
  `site`          VARCHAR(255)  NOT NULL DEFAULT '',
  `created_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_work_logs_emp_date` (`emp_id`, `work_date`),
  KEY `idx_work_logs_work_date` (`work_date`),
  CONSTRAINT `fk_work_logs_employees`
    FOREIGN KEY (`emp_id`) REFERENCES `employees` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_work_logs_amounts`
    CHECK (`normal_amount` >= 0 AND `ot_amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- ตารางเบิกเงินล่วงหน้า
-- ห้ามซ้ำเมื่อ emp_id + advance_date + amount ตรงกัน
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `advances` (
  `id`           VARCHAR(36)   NOT NULL,
  `emp_id`       VARCHAR(36)   NOT NULL,
  `advance_date` DATE          NOT NULL,
  `amount`       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `note`         VARCHAR(500)  NOT NULL DEFAULT '',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                               ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_advances_emp_date` (`emp_id`, `advance_date`),
  UNIQUE KEY `uq_advances_emp_date_amount` (`emp_id`, `advance_date`, `amount`),
  CONSTRAINT `fk_advances_employees`
    FOREIGN KEY (`emp_id`) REFERENCES `employees` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_advances_amount`
    CHECK (`amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
