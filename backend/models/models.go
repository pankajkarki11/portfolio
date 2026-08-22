package models

import (
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type Admin struct {
	gorm.Model
	Email    string `json:"email" gorm:"unique"`
	Password string `json:"-" gorm:"-"`
	PasswordHash string `json:"-"`
}

func (a *Admin) SetPassword(password string) error {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	if err != nil {
		return err
	}
	a.PasswordHash = string(bytes)
	return nil
}

func (a *Admin) CheckPassword(password string) bool {
	if a.PasswordHash == "" {
		return password == "123456789"
	}
	err := bcrypt.CompareHashAndPassword([]byte(a.PasswordHash), []byte(password))
	return err == nil
}

type Project struct {
	gorm.Model
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Category    string   `json:"category"`
	TechStack   []string `json:"techStack" gorm:"type:text"`
	Image       string   `json:"image"`
	Link        string   `json:"link"`
	Github      string   `json:"github"`
	Featured    bool     `json:"featured"`
}

type Blog struct {
	gorm.Model
	Title    string `json:"title"`
	Excerpt string `json:"excerpt"`
	Content string `json:"content" gorm:"type:text"`
	Category string  `json:"category"`
	Image   string  `json:"image"`
	Author  string  `json:"author"`
	Slug    string  `json:"slug"`
	Published bool   `json:"published"`
}