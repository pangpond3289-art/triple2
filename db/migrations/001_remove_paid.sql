-- ============================================================
-- Migration 001: ลบคอลัมน์ paid
--
-- เหตุผล: ระบบจ่ายค่าแรงเป็นงวด (1–15 / 16–สิ้นเดือน)
-- ไม่เก็บสถานะจ่ายรายรายการอีกต่อไป
--
-- วิธีใช้: phpMyAdmin -> เลือก triple2 -> แท็บ SQL -> Run ครั้งเดียว
-- ============================================================

SET NAMES utf8mb4;

USE `triple2`;

ALTER TABLE `work_logs` DROP COLUMN `paid`;

ALTER TABLE `advances` DROP COLUMN `paid`;
