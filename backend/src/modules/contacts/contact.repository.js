import pool from "../../config/db.js";

const contactRepository = {

  async create(name, email, phone) {
    const [result] = await pool.query(
      `INSERT INTO contacts (name, email, phone) 
        VALUES (?,?,?)
      `,
      [name, email, phone]
    );
    return result.insertId;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id,name,email,phone,is_locked,locked_at,created_at,updated_at
       FROM contacts 
      WHERE id = ?
      `
      , [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async findByEmail(email) {
    const [rows] = await pool.query(
      `SELECT id,name,email,phone 
      FROM contacts
      WHERE email = ?
      `, [email]);
    return rows.length > 0 ? rows[0] : null;
  },

  async findByPhone(phone) {
    const [rows] = await pool.query(
      `SELECT id,name,email,phone 
      FROM contacts
      WHERE phone = ? 
      `, [phone]);
    return rows.length > 0 ? rows[0] : null;
  },

  async checkDuplicateForUpdate(email, phone, excludeId) {
    const [rows] = await pool.query(
      `SELECT id,email,phone 
      FROM contacts
      WHERE (email = ?  OR phone = ?) AND id !=?
      `
      , [email, phone, excludeId]);
    return rows.length > 0 ? rows[0] : null;
  },

  async update(id, name, email, phone) {
    const [result] = await pool.query(
      `
      UPDATE contacts
      SET name = ?, email = ?, phone = ?
      WHERE id = ?
      `
      , [name, email, phone, id]);
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query(
      `DELETE FROM contacts
      WHERE id = ?`, [id]);
    return result.affectedRows;
  },

  async tryLock(id, lockedBy) {
    const [result] = await pool.query(
      `UPDATE contacts
      SET is_locked = 1, locked_by = ?, locked_at = NOW()
      WHERE id = ? AND is_locked = 0 
      `, [lockedBy, id]);
    return result.affectedRows > 0;
  },

  async unlock(id) {
    const [result] = await pool.query(
      `UPDATE contacts
      SET is_locked = 0, locked_by = NULL, locked_at = NULL
      WHERE id = ? AND is_locked = 1 
      `, [id]);
    return result.affectedRows > 0;
  },

  async getAllEmailsAndPhones() {
    const [rows] = await pool.query(
      `SELECT email, phone
      FROM contacts
      `
    );
    return rows;
  },

  // Contact list pagination and sorting with search
  async list({ search, sortBy, sortOrder, limit, offset }) {
    let sql = `
      SELECT id, name, email, phone, is_locked, locked_by, locked_at, created_at, updated_at 
      FROM contacts
    `;
    let countSql = `SELECT COUNT(*) as total FROM contacts`;
    const params = [];
    const countParams = [];
    const conditions = [];

    if (search) {
      conditions.push(`(name LIKE ? OR email LIKE ? OR phone LIKE ?)`);
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
      countParams.push(searchParam, searchParam, searchParam);
    }

    if (conditions.length > 0) {
      const whereClause = ` WHERE ${conditions.join(' AND ')}`;
      sql += whereClause;
      countSql += whereClause;
    }

    const allowedSortColumns = ['name', 'email', 'created_at'];
    const finalSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const finalSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';
    sql += ` ORDER BY ${finalSortBy} ${finalSortOrder}`;

    if (limit !== null && offset !== null && limit !== undefined && offset !== undefined) {
      sql += ` LIMIT ? OFFSET ?`;
      params.push(parseInt(limit, 10), parseInt(offset, 10));
    }

    const [contacts] = await pool.query(sql, params);
    const [countRows] = await pool.query(countSql, countParams);
    const total = countRows[0]?.total || 0;

    return { contacts, total };
  },

  // Batch delete contacts
  async batchDelete(ids) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map(() => '?').join(',');
    const [result] = await pool.query(
      `DELETE FROM contacts WHERE id IN (${placeholders})`,
      ids
    );
    return result.affectedRows;
  },

  // Find contacts by ids for export
  async findByIds(ids) {
    if (!ids || ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(',');
    const [rows] = await pool.query(
      `SELECT id, name, email, phone, is_locked, locked_by, locked_at, created_at, updated_at 
       FROM contacts 
       WHERE id IN (${placeholders})`,
      ids
    );
    return rows;
  }
};

export default contactRepository;